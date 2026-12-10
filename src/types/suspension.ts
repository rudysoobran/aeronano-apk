export type WheelId = 'FL' | 'FR' | 'RL' | 'RR';

export type ValveAction = 'inflate' | 'deflate';

export type ControlMode = 'momentary' | 'latch';

export type RelayIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface RelayChannel {
  id: RelayIndex;
  arduinoPin: string;
  wheel: WheelId;
  wheelLabel: string;
  action: ValveAction;
  label: string;
  onChar: string;
  offChar: string;
  wireColor: string;
}

export interface WheelState {
  id: WheelId;
  label: string;
  shortLabel: string;
  axle: 'front' | 'rear';
  psi: number;
  inflateRelayId: RelayIndex;
  deflateRelayId: RelayIndex;
}

export interface RidePreset {
  id: string;
  name: string;
  targetPsi: Record<WheelId, number>;
}

export interface BluetoothLogEntry {
  id: string;
  timestamp: string;
  direction: 'TX' | 'RX' | 'SYS';
  payload: string;
  note: string;
}

export interface SketchConfig {
  activeLow: boolean;
  useSoftwareSerial: boolean;
  rxPin: number;
  txPin: number;
  baudRate: number;
  watchdogMs: number;
}

export interface M5Core2SketchConfig {
  bluetoothName: string;
  uartPort: 'portC' | 'portA';
  baudRate: number;
}
