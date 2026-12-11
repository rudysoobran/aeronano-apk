export type AxleId = 'front' | 'rear';

export type ValveAction = 'inflate' | 'deflate';

export type ControlMode = 'momentary' | 'latch';

export type RelayIndex = 1 | 2 | 3 | 4;

export interface RelayChannel {
  id: RelayIndex;
  arduinoPin: string;
  axle: AxleId;
  axleLabel: string;
  action: ValveAction;
  label: string;
  onChar: string;
  offChar: string;
  wireColor: string;
}

export interface AxleState {
  id: AxleId;
  label: string;
  shortLabel: string;
  psi: number;
  inflateRelayId: RelayIndex;
  deflateRelayId: RelayIndex;
}

export interface RidePreset {
  id: string;
  name: string;
  targetPsi: Record<AxleId, number>;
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
