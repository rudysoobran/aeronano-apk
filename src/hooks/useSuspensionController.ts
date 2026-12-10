import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_PRESETS, RELAY_CHANNELS, WHEEL_META } from '../data/hardwareConfig';
import type {
  ControlMode,
  RelayIndex,
  RidePreset,
  SerialLogEntry,
  ValveAction,
  WheelId,
} from '../types/suspension';

const PRESETS_STORAGE_KEY = 'aeronano_presets_v1';
const PSI_STORAGE_KEY = 'aeronano_psi_v1';
const MAX_PSI = 140;

interface SerialPortLike {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
}

interface NavigatorWithSerial extends Navigator {
  serial?: {
    requestPort: () => Promise<SerialPortLike>;
  };
}

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function loadInitialPsi(): Record<WheelId, number> {
  try {
    const raw = localStorage.getItem(PSI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<WheelId, number>>;
      if (
        typeof parsed.FL === 'number' &&
        typeof parsed.FR === 'number' &&
        typeof parsed.RL === 'number' &&
        typeof parsed.RR === 'number'
      ) {
        return {
          FL: Math.max(0, Math.min(MAX_PSI, parsed.FL)),
          FR: Math.max(0, Math.min(MAX_PSI, parsed.FR)),
          RL: Math.max(0, Math.min(MAX_PSI, parsed.RL)),
          RR: Math.max(0, Math.min(MAX_PSI, parsed.RR)),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { FL: 72, FR: 72, RL: 64, RR: 64 };
}

function loadInitialPresets(): RidePreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RidePreset[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRESETS;
}

export function useSuspensionController() {
  const [relays, setRelays] = useState<Record<RelayIndex, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
    7: false,
    8: false,
  });

  const [wheelPsi, setWheelPsi] = useState<Record<WheelId, number>>(loadInitialPsi);
  const [presets, setPresets] = useState<RidePreset[]>(loadInitialPresets);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [controlMode, setControlMode] = useState<ControlMode>('momentary');
  const [activeLowLogic, setActiveLowLogic] = useState<boolean>(true);
  const [tankPsi, setTankPsi] = useState<number>(148);
  const [serialConnected, setSerialConnected] = useState<boolean>(false);
  const [serialError, setSerialError] = useState<string | null>(null);
  const [serialLogs, setSerialLogs] = useState<SerialLogEntry[]>([
    {
      id: 'init-1',
      timestamp: nowTime(),
      direction: 'SYS',
      payload: 'READY',
      note: 'Bench simulator active. Pair M5 Core2 AWS Bluetooth SPP / USB port via Web Serial for live hardware control.',
    },
  ]);

  const portRef = useRef<SerialPortLike | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter<Uint8Array> | null>(null);
  const readerCancelRef = useRef<(() => Promise<void>) | null>(null);
  const targetPresetRef = useRef<Record<WheelId, number> | null>(null);

  const webSerialSupported =
    typeof navigator !== 'undefined' && 'serial' in navigator;

  const appendLog = useCallback(
    (direction: SerialLogEntry['direction'], payload: string, note: string) => {
      setSerialLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: nowTime(),
          direction,
          payload,
          note,
        },
        ...prev.slice(0, 39),
      ]);
    },
    []
  );

  const transmitCommand = useCallback(
    async (cmdChar: string, note: string) => {
      appendLog('TX', cmdChar, note);
      if (writerRef.current) {
        try {
          const encoder = new TextEncoder();
          await writerRef.current.write(encoder.encode(cmdChar));
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Write failed';
          setSerialError(message);
          appendLog('SYS', 'ERR', `Serial write error: ${message}`);
        }
      }
    },
    [appendLog]
  );

  // Persist PSI & presets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PSI_STORAGE_KEY, JSON.stringify(wheelPsi));
    } catch {
      // ignore
    }
  }, [wheelPsi]);

  useEffect(() => {
    try {
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch {
      // ignore
    }
  }, [presets]);

  // Simulate realistic bag PSI change & tank pressure while relays are energized
  useEffect(() => {
    const anyActive = Object.values(relays).some(Boolean);
    if (!anyActive && tankPsi >= 150) return;

    const timer = window.setInterval(() => {
      let consumedAir = 0;

      setWheelPsi((prev) => {
        const next = { ...prev };
        (Object.keys(WHEEL_META) as WheelId[]).forEach((wheelId) => {
          const meta = WHEEL_META[wheelId];
          const inflating = relays[meta.inflateRelayId];
          const deflating = relays[meta.deflateRelayId];

          if (inflating && !deflating) {
            const delta = Math.min(1.8, Math.max(0.4, (tankPsi - prev[wheelId]) * 0.035));
            if (prev[wheelId] < MAX_PSI && tankPsi > prev[wheelId] + 2) {
              next[wheelId] = Number(Math.min(MAX_PSI, prev[wheelId] + delta).toFixed(1));
              consumedAir += 0.35;
            }
          } else if (deflating && !inflating) {
            const delta = Math.min(2.2, Math.max(0.6, prev[wheelId] * 0.045));
            if (prev[wheelId] > 0) {
              next[wheelId] = Number(Math.max(0, prev[wheelId] - delta).toFixed(1));
            }
          }
        });

        // If a preset target run is active, turn off corner relays once each target is reached
        if (targetPresetRef.current) {
          const target = targetPresetRef.current;
          let allReached = true;
          const updates: Partial<Record<RelayIndex, boolean>> = {};

          (Object.keys(WHEEL_META) as WheelId[]).forEach((wheelId) => {
            const meta = WHEEL_META[wheelId];
            const current = next[wheelId];
            const goal = target[wheelId];
            const diff = goal - current;

            if (Math.abs(diff) <= 1.2) {
              next[wheelId] = goal;
              updates[meta.inflateRelayId] = false;
              updates[meta.deflateRelayId] = false;
            } else {
              allReached = false;
              updates[meta.inflateRelayId] = diff > 0;
              updates[meta.deflateRelayId] = diff < 0;
            }
          });

          setRelays((rPrev) => {
            const merged = { ...rPrev, ...updates };
            return merged;
          });

          if (allReached) {
            targetPresetRef.current = null;
            void transmitCommand('X', 'Target preset reached — all valves closed');
          }
        }

        return next;
      });

      setTankPsi((prevTank) => {
        if (consumedAir > 0) {
          return Number(Math.max(85, prevTank - consumedAir).toFixed(1));
        }
        // Compressor auto-recovers tank up to 150 PSI when below 135 PSI
        if (prevTank < 150) {
          return Number(Math.min(150, prevTank + 0.45).toFixed(1));
        }
        return prevTank;
      });
    }, 90);

    return () => window.clearInterval(timer);
  }, [relays, tankPsi, transmitCommand]);

  const setSingleRelay = useCallback(
    (relayId: RelayIndex, active: boolean) => {
      targetPresetRef.current = null;
      setActivePresetId(null);
      const channel = RELAY_CHANNELS.find((c) => c.id === relayId)!;
      const pairedId: RelayIndex =
        relayId % 2 === 1 ? ((relayId + 1) as RelayIndex) : ((relayId - 1) as RelayIndex);

      setRelays((prev) => {
        const next = { ...prev };
        if (active && next[pairedId]) {
          // Interlock prevents simultaneous inflate + deflate on same corner
          next[pairedId] = false;
        }
        next[relayId] = active;
        return next;
      });

      const cmd = active ? channel.onChar : channel.offChar;
      void transmitCommand(
        cmd,
        `${channel.label} (${channel.arduinoPin}) ${active ? 'ON' : 'OFF'}`
      );
    },
    [transmitCommand]
  );

  const setWheelAction = useCallback(
    (wheelId: WheelId, action: ValveAction, active: boolean) => {
      const meta = WHEEL_META[wheelId];
      const relayId = action === 'inflate' ? meta.inflateRelayId : meta.deflateRelayId;
      setSingleRelay(relayId, active);
    },
    [setSingleRelay]
  );

  const setGroupAction = useCallback(
    (scope: 'all' | 'front' | 'rear', action: ValveAction, active: boolean) => {
      targetPresetRef.current = null;
      setActivePresetId(null);

      const targetWheels: WheelId[] =
        scope === 'all'
          ? ['FL', 'FR', 'RL', 'RR']
          : scope === 'front'
          ? ['FL', 'FR']
          : ['RL', 'RR'];

      setRelays((prev) => {
        const next = { ...prev };
        targetWheels.forEach((w) => {
          const meta = WHEEL_META[w];
          const onId = action === 'inflate' ? meta.inflateRelayId : meta.deflateRelayId;
          const offId = action === 'inflate' ? meta.deflateRelayId : meta.inflateRelayId;
          if (active) {
            next[offId] = false;
            next[onId] = true;
          } else {
            next[onId] = false;
          }
        });
        return next;
      });

      if (!active) {
        if (scope === 'all') {
          void transmitCommand('X', 'All 4 corners stopped');
        } else {
          const offChars = targetWheels
            .map((w) => {
              const meta = WHEEL_META[w];
              const id = action === 'inflate' ? meta.inflateRelayId : meta.deflateRelayId;
              return RELAY_CHANNELS.find((c) => c.id === id)!.offChar;
            })
            .join('');
          void transmitCommand(
            offChars,
            `${scope === 'front' ? 'Front' : 'Rear'} axle ${action} OFF`
          );
        }
        return;
      }

      const cmdMap: Record<'all' | 'front' | 'rear', Record<ValveAction, string>> = {
        all: { inflate: 'U', deflate: 'D' },
        front: { inflate: 'F', deflate: 'G' },
        rear: { inflate: 'R', deflate: 'S' },
      };

      const cmd = cmdMap[scope][action];
      const label =
        scope === 'all'
          ? `All 4 Wheels ${action === 'inflate' ? 'Inflate' : 'Deflate'}`
          : `${scope === 'front' ? 'Front' : 'Rear'} Axle ${
              action === 'inflate' ? 'Inflate' : 'Deflate'
            }`;
      void transmitCommand(cmd, label);
    },
    [transmitCommand]
  );

  const stopAll = useCallback(() => {
    targetPresetRef.current = null;
    setActivePresetId(null);
    setRelays({
      1: false,
      2: false,
      3: false,
      4: false,
      5: false,
      6: false,
      7: false,
      8: false,
    });
    void transmitCommand('X', 'Master Stop — All 8 relays de-energized');
  }, [transmitCommand]);

  const applyPreset = useCallback(
    (preset: RidePreset) => {
      setActivePresetId(preset.id);
      targetPresetRef.current = { ...preset.targetPsi };

      const updates: Record<RelayIndex, boolean> = {
        1: false,
        2: false,
        3: false,
        4: false,
        5: false,
        6: false,
        7: false,
        8: false,
      };
      let cmdBatch = '';

      (Object.keys(WHEEL_META) as WheelId[]).forEach((w) => {
        const meta = WHEEL_META[w];
        const diff = preset.targetPsi[w] - wheelPsi[w];
        if (Math.abs(diff) > 1.2) {
          const targetId = diff > 0 ? meta.inflateRelayId : meta.deflateRelayId;
          updates[targetId] = true;
          const ch = RELAY_CHANNELS.find((c) => c.id === targetId)!;
          cmdBatch += ch.onChar;
        }
      });

      setRelays(updates);
      if (cmdBatch) {
        void transmitCommand(cmdBatch, `Running preset "${preset.name}"`);
      } else {
        targetPresetRef.current = null;
        appendLog('SYS', 'OK', `Already at "${preset.name}" target pressure`);
      }
    },
    [appendLog, transmitCommand, wheelPsi]
  );

  const saveCurrentAsPreset = useCallback(
    (name: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const newPreset: RidePreset = {
        id: `custom-${Date.now()}`,
        name: cleanName,
        targetPsi: {
          FL: Math.round(wheelPsi.FL),
          FR: Math.round(wheelPsi.FR),
          RL: Math.round(wheelPsi.RL),
          RR: Math.round(wheelPsi.RR),
        },
      };
      setPresets((prev) => [...prev, newPreset]);
      setActivePresetId(newPreset.id);
    },
    [wheelPsi]
  );

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
    setActivePresetId((curr) => (curr === id ? null : curr));
  }, []);

  const connectSerial = useCallback(async () => {
    setSerialError(null);
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial) {
      setSerialError(
        'Web Serial is not supported in this browser. Use Chrome or Edge on desktop, or copy the Arduino sketch for your Bluetooth terminal app.'
      );
      return;
    }

    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 9600 });
      portRef.current = port;

      if (port.writable) {
        writerRef.current = port.writable.getWriter();
      }

      if (port.readable) {
        const reader = port.readable.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        readerCancelRef.current = async () => {
          try {
            await reader.cancel();
            reader.releaseLock();
          } catch {
            // ignore
          }
        };

        void (async () => {
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              if (value) {
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split(/\r?\n/);
                buffer = lines.pop() ?? '';
                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed) continue;
                  appendLog('RX', trimmed, 'M5 Core2 AWS / Nano response');
                  if (trimmed.startsWith('STATE:') && trimmed.length >= 14) {
                    const bits = trimmed.slice(6, 14);
                    setRelays({
                      1: bits[0] === '1',
                      2: bits[1] === '1',
                      3: bits[2] === '1',
                      4: bits[3] === '1',
                      5: bits[4] === '1',
                      6: bits[5] === '1',
                      7: bits[6] === '1',
                      8: bits[7] === '1',
                    });
                  }
                }
              }
            }
          } catch {
            // stream closed
          }
        })();
      }

      setSerialConnected(true);
      appendLog('SYS', 'OPEN', 'Connected at 9600 baud');
      void transmitCommand('?', 'Query initial relay bank state');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Port connection cancelled';
      if (!msg.toLowerCase().includes('no port selected')) {
        setSerialError(msg);
      }
    }
  }, [appendLog, transmitCommand]);

  const disconnectSerial = useCallback(async () => {
    try {
      await transmitCommand('X', 'Safety shutoff before disconnect');
      if (readerCancelRef.current) {
        await readerCancelRef.current();
        readerCancelRef.current = null;
      }
      if (writerRef.current) {
        writerRef.current.releaseLock();
        writerRef.current = null;
      }
      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }
    } catch {
      // ignore close errors
    } finally {
      setSerialConnected(false);
      appendLog('SYS', 'CLOSED', 'Serial port disconnected');
    }
  }, [appendLog, transmitCommand]);

  const activeRelayCount = Object.values(relays).filter(Boolean).length;

  return {
    relays,
    wheelPsi,
    tankPsi,
    presets,
    activePresetId,
    controlMode,
    setControlMode,
    activeLowLogic,
    setActiveLowLogic,
    serialConnected,
    serialError,
    webSerialSupported,
    serialLogs,
    activeRelayCount,
    setSingleRelay,
    setWheelAction,
    setGroupAction,
    stopAll,
    applyPreset,
    saveCurrentAsPreset,
    deletePreset,
    connectSerial,
    disconnectSerial,
    clearLogs: () => setSerialLogs([]),
  };
}
