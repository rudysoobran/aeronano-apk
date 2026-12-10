import { Capacitor } from '@capacitor/core';
import {
  BleClient,
  dataViewToText,
  textToDataView,
} from '@capacitor-community/bluetooth-le';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PRESETS,
  M5CORE2_BLE_RX_CHAR_UUID,
  M5CORE2_BLE_SERVICE_UUID,
  M5CORE2_BLE_TX_CHAR_UUID,
  RELAY_CHANNELS,
  WHEEL_META,
} from '../data/hardwareConfig';
import type {
  BluetoothLogEntry,
  ControlMode,
  RelayIndex,
  RidePreset,
  ValveAction,
  WheelId,
} from '../types/suspension';

const PRESETS_STORAGE_KEY = 'aeronano_presets_v1';
const PSI_STORAGE_KEY = 'aeronano_psi_v1';
const MAX_PSI = 140;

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
  const [bluetoothConnected, setBluetoothConnected] = useState<boolean>(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [bluetoothError, setBluetoothError] = useState<string | null>(null);
  const [bluetoothLogs, setBluetoothLogs] = useState<BluetoothLogEntry[]>([
    {
      id: 'init-1',
      timestamp: nowTime(),
      direction: 'SYS',
      payload: 'READY',
      note: 'Bench simulator active. Tap "Connect M5 Core2 Bluetooth" to pair wirelessly over BLE GATT.',
    },
  ]);

  const deviceIdRef = useRef<string | null>(null);
  const rxBufferRef = useRef<string>('');
  const targetPresetRef = useRef<Record<WheelId, number> | null>(null);

  const appendLog = useCallback(
    (direction: BluetoothLogEntry['direction'], payload: string, note: string) => {
      setBluetoothLogs((prev) => [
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
      const deviceId = deviceIdRef.current;
      if (!deviceId) return;

      const payload = textToDataView(cmdChar);
      try {
        await BleClient.writeWithoutResponse(
          deviceId,
          M5CORE2_BLE_SERVICE_UUID,
          M5CORE2_BLE_RX_CHAR_UUID,
          payload
        );
      } catch {
        try {
          await BleClient.write(
            deviceId,
            M5CORE2_BLE_SERVICE_UUID,
            M5CORE2_BLE_RX_CHAR_UUID,
            payload
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Bluetooth write failed';
          setBluetoothError(message);
          appendLog('SYS', 'ERR', `BLE write error: ${message}`);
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

  // Clean up active BLE connection on unmount
  useEffect(() => {
    return () => {
      const deviceId = deviceIdRef.current;
      if (deviceId) {
        deviceIdRef.current = null;
        void BleClient.disconnect(deviceId).catch(() => {});
      }
    };
  }, []);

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

          setRelays((rPrev) => ({ ...rPrev, ...updates }));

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
        // Compressor auto-recovers tank up to 150 PSI when below 150 PSI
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

  const handleIncomingNotification = useCallback(
    (value: DataView) => {
      const chunk = dataViewToText(value);
      if (!chunk) return;
      rxBufferRef.current += chunk;
      const lines = rxBufferRef.current.split(/\r?\n/);
      rxBufferRef.current = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        appendLog('RX', trimmed, 'M5 Core2 AWS Bluetooth telemetry');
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
    },
    [appendLog]
  );

  const connectBluetooth = useCallback(async () => {
    setBluetoothError(null);
    setIsConnecting(true);

    try {
      await BleClient.initialize({ androidNeverForLocation: true });

      if (Capacitor.isNativePlatform()) {
        const enabled = await BleClient.isEnabled();
        if (!enabled) {
          await BleClient.requestEnable();
        }
      }

      const device = await BleClient.requestDevice({
        services: [M5CORE2_BLE_SERVICE_UUID],
      });

      await BleClient.connect(device.deviceId, () => {
        deviceIdRef.current = null;
        rxBufferRef.current = '';
        setBluetoothConnected(false);
        setConnectedDeviceName(null);
        appendLog('SYS', 'LOST', 'M5 Core2 Bluetooth connection closed');
      });

      deviceIdRef.current = device.deviceId;
      rxBufferRef.current = '';

      await BleClient.startNotifications(
        device.deviceId,
        M5CORE2_BLE_SERVICE_UUID,
        M5CORE2_BLE_TX_CHAR_UUID,
        handleIncomingNotification
      );

      const label = device.name || 'AeroNano-M5Core2';
      setConnectedDeviceName(label);
      setBluetoothConnected(true);
      appendLog('SYS', 'BLE', `Connected to ${label}`);
      void transmitCommand('?', 'Query initial relay bank state');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bluetooth connection failed';
      const lower = msg.toLowerCase();
      if (
        !lower.includes('cancel') &&
        !lower.includes('no device selected') &&
        !lower.includes('user did not select')
      ) {
        if (lower.includes('web bluetooth api not available')) {
          setBluetoothError(
            'Web Bluetooth is unavailable in this browser. Open in Chrome/Edge over HTTPS or use the AeroNano Android APK for direct M5 Core2 Bluetooth.'
          );
        } else {
          setBluetoothError(msg);
        }
      }
    } finally {
      setIsConnecting(false);
    }
  }, [appendLog, handleIncomingNotification, transmitCommand]);

  const disconnectBluetooth = useCallback(async () => {
    const deviceId = deviceIdRef.current;
    try {
      if (deviceId) {
        await transmitCommand('X', 'Safety shutoff before disconnect');
        await BleClient.stopNotifications(
          deviceId,
          M5CORE2_BLE_SERVICE_UUID,
          M5CORE2_BLE_TX_CHAR_UUID
        ).catch(() => {});
        await BleClient.disconnect(deviceId).catch(() => {});
      }
    } finally {
      deviceIdRef.current = null;
      rxBufferRef.current = '';
      setBluetoothConnected(false);
      setConnectedDeviceName(null);
      appendLog('SYS', 'CLOSED', 'M5 Core2 Bluetooth disconnected');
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
    bluetoothConnected,
    connectedDeviceName,
    isConnecting,
    bluetoothError,
    bluetoothLogs,
    activeRelayCount,
    setSingleRelay,
    setWheelAction,
    setGroupAction,
    stopAll,
    applyPreset,
    saveCurrentAsPreset,
    deletePreset,
    connectBluetooth,
    disconnectBluetooth,
    clearLogs: () => setBluetoothLogs([]),
  };
}
