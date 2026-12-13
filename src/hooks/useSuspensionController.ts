import { Capacitor } from '@capacitor/core';
import {
  BleClient,
  ConnectionPriority,
  dataViewToText,
  textToDataView,
  type BleDevice,
} from '@capacitor-community/bluetooth-le';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AXLE_META,
  DEFAULT_PRESETS,
  M5CORE2_BLE_RX_CHAR_UUID,
  M5CORE2_BLE_SERVICE_UUID,
  M5CORE2_BLE_TX_CHAR_UUID,
  RELAY_CHANNELS,
} from '../data/hardwareConfig';
import type {
  AxleId,
  BluetoothLogEntry,
  ControlMode,
  RelayIndex,
  RidePreset,
  ValveAction,
} from '../types/suspension';
import {
  isVoiceRecognitionSupported,
  listenForVoiceCommand,
  parseVoiceSuspensionCommand,
  stopVoiceRecognition,
} from '../utils/voiceCommands';

const PRESETS_STORAGE_KEY = 'airnano_presets_4ch_v1';
const PSI_STORAGE_KEY = 'airnano_psi_4ch_v1';
const BLE_DEVICE_STORAGE_KEY = 'aeronano_ble_device_v1';
const MAX_PSI = 140;

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function loadInitialPsi(): Record<AxleId, number> {
  try {
    const raw = localStorage.getItem(PSI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<AxleId, number>>;
      if (typeof parsed.front === 'number' && typeof parsed.rear === 'number') {
        return {
          front: Math.max(0, Math.min(MAX_PSI, parsed.front)),
          rear: Math.max(0, Math.min(MAX_PSI, parsed.rear)),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { front: 72, rear: 64 };
}

function loadInitialPresets(): RidePreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RidePreset[];
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every(
          (p) =>
            p.targetPsi &&
            typeof p.targetPsi.front === 'number' &&
            typeof p.targetPsi.rear === 'number'
        )
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRESETS;
}

function loadSavedBleDevice(): { deviceId: string; name?: string } | null {
  try {
    const raw = localStorage.getItem(BLE_DEVICE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { deviceId?: string; name?: string };
      if (typeof parsed.deviceId === 'string' && parsed.deviceId.length > 0) {
        return { deviceId: parsed.deviceId, name: parsed.name };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function saveBleDevice(device: BleDevice): void {
  try {
    localStorage.setItem(
      BLE_DEVICE_STORAGE_KEY,
      JSON.stringify({ deviceId: device.deviceId, name: device.name })
    );
  } catch {
    // ignore
  }
}

export function useSuspensionController() {
  const [relays, setRelays] = useState<Record<RelayIndex, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
  });

  const [axlePsi, setAxlePsi] = useState<Record<AxleId, number>>(loadInitialPsi);
  const [presets, setPresets] = useState<RidePreset[]>(loadInitialPresets);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [controlMode, setControlMode] = useState<ControlMode>('momentary');
  const [activeLowLogic, setActiveLowLogic] = useState<boolean>(false);
  const [tankPsi, setTankPsi] = useState<number>(148);
  const [bluetoothConnected, setBluetoothConnected] = useState<boolean>(false);
  const [bluetoothVerified, setBluetoothVerified] = useState<boolean>(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [bluetoothError, setBluetoothError] = useState<string | null>(null);
  const [voiceListening, setVoiceListening] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [voicePulseMs, setVoicePulseMs] = useState<number>(1500);
  const [bluetoothLogs, setBluetoothLogs] = useState<BluetoothLogEntry[]>([
    {
      id: 'init-1',
      timestamp: nowTime(),
      direction: 'SYS',
      payload: 'READY',
      note: 'Auto-connecting to M5 Core2 AWS when phone Bluetooth is enabled.',
    },
  ]);

  const deviceIdRef = useRef<string | null>(null);
  const rxBufferRef = useRef<string>('');
  const targetPresetRef = useRef<Record<AxleId, number> | null>(null);
  const autoConnectBusyRef = useRef<boolean>(false);
  const userDisconnectedRef = useRef<boolean>(false);
  const verifyTimerRef = useRef<number | null>(null);
  const verifiedRef = useRef<boolean>(false);
  const voiceTimerRef = useRef<number | null>(null);
  const voiceListenBusyRef = useRef<boolean>(false);
  const onM5VoiceTriggerRef = useRef<(() => void) | null>(null);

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
    async (cmdChar: string, note: string): Promise<boolean> => {
      appendLog('TX', cmdChar, note);
      const deviceId = deviceIdRef.current;
      if (!deviceId) return false;

      const payload = textToDataView(cmdChar);
      try {
        await BleClient.writeWithoutResponse(
          deviceId,
          M5CORE2_BLE_SERVICE_UUID,
          M5CORE2_BLE_RX_CHAR_UUID,
          payload
        );
        return true;
      } catch {
        try {
          await BleClient.write(
            deviceId,
            M5CORE2_BLE_SERVICE_UUID,
            M5CORE2_BLE_RX_CHAR_UUID,
            payload
          );
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Bluetooth write failed';
          setBluetoothError(message);
          appendLog('SYS', 'ERR', `BLE write error: ${message}`);
          return false;
        }
      }
    },
    [appendLog]
  );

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

        if (trimmed === 'M5:OK' || trimmed.startsWith('STATE:')) {
          if (!verifiedRef.current) {
            verifiedRef.current = true;
            setBluetoothVerified(true);
            appendLog('SYS', 'VERIFIED', 'Two-way M5 Core2 Bluetooth connectivity verified');
          }
        }

        appendLog('RX', trimmed, 'M5 Core2 AWS Bluetooth telemetry');

        if (trimmed === 'VOICE:LISTEN') {
          appendLog('SYS', 'VOICE', 'M5 Core2 triggered hands-free voice command');
          onM5VoiceTriggerRef.current?.();
        } else if (trimmed.startsWith('STATE:') && trimmed.length >= 10) {
          const bits = trimmed.slice(6, 10);
          setRelays({
            1: bits[0] === '1',
            2: bits[1] === '1',
            3: bits[2] === '1',
            4: bits[3] === '1',
          });
        }
      }
    },
    [appendLog]
  );

  const verifyBluetoothConnection = useCallback(async () => {
    if (!deviceIdRef.current) return;
    verifiedRef.current = false;
    setBluetoothVerified(false);
    await transmitCommand('?', 'Verify M5 Core2 BLE connectivity & Arduino Uno state');

    if (verifyTimerRef.current) {
      window.clearTimeout(verifyTimerRef.current);
    }
    verifyTimerRef.current = window.setTimeout(() => {
      if (deviceIdRef.current && !verifiedRef.current) {
        void transmitCommand('?', 'Retry M5 Core2 BLE connectivity check');
      }
    }, 1200);
  }, [transmitCommand]);

  const establishBleSession = useCallback(
    async (device: BleDevice, timeoutMs = 8000): Promise<void> => {
      await BleClient.connect(
        device.deviceId,
        () => {
          deviceIdRef.current = null;
          rxBufferRef.current = '';
          verifiedRef.current = false;
          setBluetoothConnected(false);
          setBluetoothVerified(false);
          setConnectedDeviceName(null);
          appendLog('SYS', 'LOST', 'M5 Core2 Bluetooth connection closed');
        },
        { timeout: timeoutMs }
      );

      deviceIdRef.current = device.deviceId;
      rxBufferRef.current = '';
      verifiedRef.current = false;
      setBluetoothVerified(false);
      saveBleDevice(device);

      if (Capacitor.isNativePlatform()) {
        await BleClient.requestConnectionPriority(
          device.deviceId,
          ConnectionPriority.CONNECTION_PRIORITY_HIGH
        ).catch(() => {});
      }

      await BleClient.startNotifications(
        device.deviceId,
        M5CORE2_BLE_SERVICE_UUID,
        M5CORE2_BLE_TX_CHAR_UUID,
        handleIncomingNotification
      );

      const label = device.name || 'AirNano-M5Core2';
      setConnectedDeviceName(label);
      setBluetoothConnected(true);
      setBluetoothError(null);
      appendLog('SYS', 'BLE', `Connected to ${label} (Onboard Blue LED active)`);

      await verifyBluetoothConnection();
    },
    [appendLog, handleIncomingNotification, verifyBluetoothConnection]
  );

  const autoConnectM5Core2 = useCallback(async () => {
    if (deviceIdRef.current || autoConnectBusyRef.current || userDisconnectedRef.current) {
      return;
    }

    autoConnectBusyRef.current = true;
    try {
      await BleClient.initialize({ androidNeverForLocation: true });

      if (Capacitor.isNativePlatform()) {
        const enabled = await BleClient.isEnabled();
        if (!enabled) {
          return;
        }
      }

      setIsConnecting(true);

      // 1. Attach if already connected at OS Bluetooth layer
      const connectedDevices = await BleClient.getConnectedDevices([
        M5CORE2_BLE_SERVICE_UUID,
      ]).catch(() => []);
      if (connectedDevices.length > 0) {
        await establishBleSession(connectedDevices[0], 5000);
        return;
      }

      // 2. Try previously paired AirNano / AeroNano M5 Core2 device
      const saved = loadSavedBleDevice();
      if (saved) {
        if (Capacitor.isNativePlatform()) {
          try {
            await establishBleSession(saved, 4500);
            return;
          } catch {
            // Fall through to bonded/scan discovery
          }
        } else {
          const permitted = await BleClient.getDevices([saved.deviceId]).catch(() => []);
          if (permitted.length > 0) {
            try {
              await establishBleSession(permitted[0], 4500);
              return;
            } catch {
              // Ignore on web if peripheral out of range
            }
          }
        }
      }

      // 3. On Android, check bonded Bluetooth devices & perform quick BLE auto-scan
      if (Capacitor.isNativePlatform()) {
        const bonded = await BleClient.getBondedDevices().catch(() => []);
        const matchingBonded = bonded.find((d) => {
          const n = (d.name ?? '').toLowerCase();
          return n.includes('airnano') || n.includes('aeronano') || n.includes('m5core2');
        });
        if (matchingBonded) {
          try {
            await establishBleSession(matchingBonded, 4500);
            return;
          } catch {
            // Fall through to active BLE scan
          }
        }

        let discovered: BleDevice | null = null;
        await new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            void BleClient.stopLEScan().catch(() => {}).finally(resolve);
          };

          const timer = window.setTimeout(finish, 5000);

          void BleClient.requestLEScan(
            { services: [M5CORE2_BLE_SERVICE_UUID], allowDuplicates: false },
            (result) => {
              discovered = result.device;
              finish();
            }
          ).catch(finish);
        });

        if (discovered && !deviceIdRef.current) {
          await establishBleSession(discovered, 6000);
        }
      }
    } catch {
      // Auto-connect stays silent when phone Bluetooth or Web Bluetooth isn't ready yet
    } finally {
      autoConnectBusyRef.current = false;
      setIsConnecting(false);
    }
  }, [establishBleSession]);

  // Persist PSI & presets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PSI_STORAGE_KEY, JSON.stringify(axlePsi));
    } catch {
      // ignore
    }
  }, [axlePsi]);

  useEffect(() => {
    try {
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch {
      // ignore
    }
  }, [presets]);

  // Auto-connect on startup, when phone Bluetooth turns ON, and when returning to foreground
  useEffect(() => {
    let active = true;

    const initAndWatch = async () => {
      try {
        await BleClient.initialize({ androidNeverForLocation: true });
        if (!active) return;

        if (Capacitor.isNativePlatform()) {
          await BleClient.startEnabledNotifications((enabled) => {
            if (enabled) {
              userDisconnectedRef.current = false;
              appendLog('SYS', 'BT ON', 'Phone Bluetooth active — connecting to M5 Core2...');
              void autoConnectM5Core2();
            } else {
              deviceIdRef.current = null;
              verifiedRef.current = false;
              setBluetoothConnected(false);
              setBluetoothVerified(false);
              setConnectedDeviceName(null);
              appendLog('SYS', 'BT OFF', 'Phone Bluetooth disabled');
            }
          }).catch(() => {});
        }

        void autoConnectM5Core2();
      } catch {
        // Web browser without Web Bluetooth falls back gracefully to bench simulator
      }
    };

    void initAndWatch();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !deviceIdRef.current) {
        void autoConnectM5Core2();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (verifyTimerRef.current) {
        window.clearTimeout(verifyTimerRef.current);
      }
      if (Capacitor.isNativePlatform()) {
        void BleClient.stopEnabledNotifications().catch(() => {});
        void BleClient.stopLEScan().catch(() => {});
      }
      const deviceId = deviceIdRef.current;
      if (deviceId) {
        deviceIdRef.current = null;
        void BleClient.disconnect(deviceId).catch(() => {});
      }
    };
  }, [appendLog, autoConnectM5Core2]);

  // Simulate realistic axle PSI change & tank pressure while relays are energized
  useEffect(() => {
    const anyActive = Object.values(relays).some(Boolean);
    if (!anyActive && tankPsi >= 150) return;

    const timer = window.setInterval(() => {
      let consumedAir = 0;

      setAxlePsi((prev) => {
        const next = { ...prev };
        (Object.keys(AXLE_META) as AxleId[]).forEach((axleId) => {
          const meta = AXLE_META[axleId];
          const inflating = relays[meta.inflateRelayId];
          const deflating = relays[meta.deflateRelayId];

          if (inflating && !deflating) {
            const delta = Math.min(1.8, Math.max(0.4, (tankPsi - prev[axleId]) * 0.035));
            if (prev[axleId] < MAX_PSI && tankPsi > prev[axleId] + 2) {
              next[axleId] = Number(Math.min(MAX_PSI, prev[axleId] + delta).toFixed(1));
              consumedAir += 0.5;
            }
          } else if (deflating && !inflating) {
            const delta = Math.min(2.2, Math.max(0.6, prev[axleId] * 0.045));
            if (prev[axleId] > 0) {
              next[axleId] = Number(Math.max(0, prev[axleId] - delta).toFixed(1));
            }
          }
        });

        if (targetPresetRef.current) {
          const target = targetPresetRef.current;
          let allReached = true;
          const updates: Partial<Record<RelayIndex, boolean>> = {};

          (Object.keys(AXLE_META) as AxleId[]).forEach((axleId) => {
            const meta = AXLE_META[axleId];
            const current = next[axleId];
            const goal = target[axleId];
            const diff = goal - current;

            if (Math.abs(diff) <= 1.2) {
              next[axleId] = goal;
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
            void transmitCommand('X', 'Target preset reached — all 4 valves closed');
          }
        }

        return next;
      });

      setTankPsi((prevTank) => {
        if (consumedAir > 0) {
          return Number(Math.max(85, prevTank - consumedAir).toFixed(1));
        }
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
      if (voiceTimerRef.current) {
        window.clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
      targetPresetRef.current = null;
      setActivePresetId(null);
      const channel = RELAY_CHANNELS.find((c) => c.id === relayId)!;
      const pairedId: RelayIndex =
        relayId % 2 === 1 ? ((relayId + 1) as RelayIndex) : ((relayId - 1) as RelayIndex);

      setRelays((prev) => {
        const next = { ...prev };
        if (active && next[pairedId]) {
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

  const setAxleAction = useCallback(
    (axleId: AxleId, action: ValveAction, active: boolean) => {
      const meta = AXLE_META[axleId];
      const relayId = action === 'inflate' ? meta.inflateRelayId : meta.deflateRelayId;
      setSingleRelay(relayId, active);
    },
    [setSingleRelay]
  );

  const setGroupAction = useCallback(
    (scope: 'all' | 'front' | 'rear', action: ValveAction, active: boolean) => {
      targetPresetRef.current = null;
      setActivePresetId(null);

      const targetAxles: AxleId[] =
        scope === 'all' ? ['front', 'rear'] : [scope];

      setRelays((prev) => {
        const next = { ...prev };
        targetAxles.forEach((a) => {
          const meta = AXLE_META[a];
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
          void transmitCommand('X', 'All 4 relays stopped');
        } else {
          const meta = AXLE_META[scope];
          const id = action === 'inflate' ? meta.inflateRelayId : meta.deflateRelayId;
          const offChar = RELAY_CHANNELS.find((c) => c.id === id)!.offChar;
          void transmitCommand(
            offChar,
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
    if (voiceTimerRef.current) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    targetPresetRef.current = null;
    setActivePresetId(null);
    setRelays({
      1: false,
      2: false,
      3: false,
      4: false,
    });
    void transmitCommand('X', 'Master Stop — All 4 relays de-energized');
  }, [transmitCommand]);

  const applyPreset = useCallback(
    (preset: RidePreset) => {
      if (voiceTimerRef.current) {
        window.clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
      setActivePresetId(preset.id);
      targetPresetRef.current = { ...preset.targetPsi };

      const updates: Record<RelayIndex, boolean> = {
        1: false,
        2: false,
        3: false,
        4: false,
      };
      let cmdBatch = '';

      (Object.keys(AXLE_META) as AxleId[]).forEach((a) => {
        const meta = AXLE_META[a];
        const diff = preset.targetPsi[a] - axlePsi[a];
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
    [appendLog, axlePsi, transmitCommand]
  );

  const saveCurrentAsPreset = useCallback(
    (name: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const newPreset: RidePreset = {
        id: `custom-${Date.now()}`,
        name: cleanName,
        targetPsi: {
          front: Math.round(axlePsi.front),
          rear: Math.round(axlePsi.rear),
        },
      };
      setPresets((prev) => [...prev, newPreset]);
      setActivePresetId(newPreset.id);
    },
    [axlePsi]
  );

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
    setActivePresetId((curr) => (curr === id ? null : curr));
  }, []);

  const connectBluetooth = useCallback(async () => {
    userDisconnectedRef.current = false;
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
        optionalServices: [M5CORE2_BLE_SERVICE_UUID],
      });

      await establishBleSession(device, 10000);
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
            'Web Bluetooth is unavailable in this browser. Open in Chrome/Edge over HTTPS or use the AirNano Android APK for automatic M5 Core2 Bluetooth.'
          );
        } else {
          setBluetoothError(msg);
        }
      }
    } finally {
      setIsConnecting(false);
    }
  }, [establishBleSession]);

  const disconnectBluetooth = useCallback(async () => {
    userDisconnectedRef.current = true;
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
      verifiedRef.current = false;
      setBluetoothConnected(false);
      setBluetoothVerified(false);
      setConnectedDeviceName(null);
      appendLog('SYS', 'CLOSED', 'M5 Core2 Bluetooth disconnected');
    }
  }, [appendLog, transmitCommand]);

  const stopVoiceListening = useCallback(async () => {
    voiceListenBusyRef.current = false;
    setVoiceListening(false);
    await stopVoiceRecognition();
  }, []);

  const startVoiceListening = useCallback(
    async (source: 'app' | 'm5core2' = 'app') => {
      if (voiceListenBusyRef.current) return;
      if (!isVoiceRecognitionSupported()) {
        setVoiceFeedback('Voice recognition requires Chrome/Edge or the AirNano APK.');
        return;
      }

      voiceListenBusyRef.current = true;
      setVoiceListening(true);
      setVoiceTranscript(null);
      setVoiceFeedback(
        source === 'm5core2'
          ? 'M5 Core2 triggered — say "Front Up", "Rear Down", "All Up", or "Stop"'
          : 'Listening — say "Front Up", "Rear Down", "All Up", or "Stop"'
      );

      try {
        const transcript = await listenForVoiceCommand();
        setVoiceTranscript(transcript);
        const parsed = parseVoiceSuspensionCommand(transcript, presets);

        if (!parsed) {
          setVoiceFeedback(`Unrecognized: "${transcript}"`);
          appendLog('SYS', 'VOICE', `Unrecognized phrase: "${transcript}"`);
          return;
        }

        if (parsed.kind === 'stop') {
          stopAll();
          setVoiceFeedback(`Executed: ${parsed.label}`);
          appendLog('SYS', 'VOICE', `Voice Stop executed ("${transcript}")`);
          return;
        }

        if (parsed.kind === 'preset') {
          if (voiceTimerRef.current) {
            window.clearTimeout(voiceTimerRef.current);
            voiceTimerRef.current = null;
          }
          applyPreset(parsed.preset);
          setVoiceFeedback(`Executed: ${parsed.label}`);
          appendLog('SYS', 'VOICE', `Voice Preset "${parsed.preset.name}" ("${transcript}")`);
          return;
        }

        if (voiceTimerRef.current) {
          window.clearTimeout(voiceTimerRef.current);
          voiceTimerRef.current = null;
        }

        setGroupAction(parsed.scope, parsed.action, true);
        // Trigger M5 Core2 speaker chime (+ raise / - lower) without forwarding to Uno
        void transmitCommand(
          parsed.action === 'inflate' ? '+' : '-',
          `Voice chime (${parsed.label})`
        );

        if (voicePulseMs > 0) {
          setVoiceFeedback(
            `${parsed.label} (${(voicePulseMs / 1000).toFixed(1)}s pulse)`
          );
          voiceTimerRef.current = window.setTimeout(() => {
            voiceTimerRef.current = null;
            setGroupAction(parsed.scope, parsed.action, false);
          }, voicePulseMs);
        } else {
          setVoiceFeedback(`${parsed.label} (Hold until Stop)`);
        }

        appendLog('SYS', 'VOICE', `Voice executed: ${parsed.label} ("${transcript}")`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Voice recognition failed';
        setVoiceFeedback(msg);
      } finally {
        voiceListenBusyRef.current = false;
        setVoiceListening(false);
      }
    },
    [
      appendLog,
      applyPreset,
      presets,
      setGroupAction,
      stopAll,
      transmitCommand,
      voicePulseMs,
    ]
  );

  useEffect(() => {
    onM5VoiceTriggerRef.current = () => {
      void startVoiceListening('m5core2');
    };
  }, [startVoiceListening]);

  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) {
        window.clearTimeout(voiceTimerRef.current);
      }
    };
  }, []);

  const activeRelayCount = Object.values(relays).filter(Boolean).length;

  return {
    relays,
    axlePsi,
    tankPsi,
    presets,
    activePresetId,
    controlMode,
    setControlMode,
    activeLowLogic,
    setActiveLowLogic,
    bluetoothConnected,
    bluetoothVerified,
    connectedDeviceName,
    isConnecting,
    bluetoothError,
    bluetoothLogs,
    activeRelayCount,
    voiceSupported: isVoiceRecognitionSupported(),
    voiceListening,
    voiceTranscript,
    voiceFeedback,
    voicePulseMs,
    setVoicePulseMs,
    startVoiceListening,
    stopVoiceListening,
    setSingleRelay,
    setAxleAction,
    setGroupAction,
    stopAll,
    applyPreset,
    saveCurrentAsPreset,
    deletePreset,
    connectBluetooth,
    disconnectBluetooth,
    verifyBluetoothConnection,
    clearLogs: () => setBluetoothLogs([]),
  };
}
