import type {
  M5Core2SketchConfig,
  RelayChannel,
  RidePreset,
  SketchConfig,
  WheelId,
} from '../types/suspension';

export const M5CORE2_BLE_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const M5CORE2_BLE_RX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
export const M5CORE2_BLE_TX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

export const RELAY_CHANNELS: RelayChannel[] = [
  {
    id: 1,
    arduinoPin: 'D2',
    wheel: 'FL',
    wheelLabel: 'Front Left',
    action: 'inflate',
    label: 'FL Inflate',
    onChar: '1',
    offChar: 'a',
    wireColor: '#2563EB',
  },
  {
    id: 2,
    arduinoPin: 'D3',
    wheel: 'FL',
    wheelLabel: 'Front Left',
    action: 'deflate',
    label: 'FL Deflate',
    onChar: '2',
    offChar: 'b',
    wireColor: '#D97706',
  },
  {
    id: 3,
    arduinoPin: 'D4',
    wheel: 'FR',
    wheelLabel: 'Front Right',
    action: 'inflate',
    label: 'FR Inflate',
    onChar: '3',
    offChar: 'c',
    wireColor: '#2563EB',
  },
  {
    id: 4,
    arduinoPin: 'D5',
    wheel: 'FR',
    wheelLabel: 'Front Right',
    action: 'deflate',
    label: 'FR Deflate',
    onChar: '4',
    offChar: 'd',
    wireColor: '#D97706',
  },
  {
    id: 5,
    arduinoPin: 'D6',
    wheel: 'RL',
    wheelLabel: 'Rear Left',
    action: 'inflate',
    label: 'RL Inflate',
    onChar: '5',
    offChar: 'e',
    wireColor: '#2563EB',
  },
  {
    id: 6,
    arduinoPin: 'D7',
    wheel: 'RL',
    wheelLabel: 'Rear Left',
    action: 'deflate',
    label: 'RL Deflate',
    onChar: '6',
    offChar: 'f',
    wireColor: '#D97706',
  },
  {
    id: 7,
    arduinoPin: 'D8',
    wheel: 'RR',
    wheelLabel: 'Rear Right',
    action: 'inflate',
    label: 'RR Inflate',
    onChar: '7',
    offChar: 'g',
    wireColor: '#2563EB',
  },
  {
    id: 8,
    arduinoPin: 'D9',
    wheel: 'RR',
    wheelLabel: 'Rear Right',
    action: 'deflate',
    label: 'RR Deflate',
    onChar: '8',
    offChar: 'h',
    wireColor: '#D97706',
  },
];

export const WHEEL_META: Record<
  WheelId,
  {
    label: string;
    shortLabel: string;
    axle: 'front' | 'rear';
    inflateRelayId: 1 | 3 | 5 | 7;
    deflateRelayId: 2 | 4 | 6 | 8;
  }
> = {
  FL: {
    label: 'Front Left',
    shortLabel: 'FL',
    axle: 'front',
    inflateRelayId: 1,
    deflateRelayId: 2,
  },
  FR: {
    label: 'Front Right',
    shortLabel: 'FR',
    axle: 'front',
    inflateRelayId: 3,
    deflateRelayId: 4,
  },
  RL: {
    label: 'Rear Left',
    shortLabel: 'RL',
    axle: 'rear',
    inflateRelayId: 5,
    deflateRelayId: 6,
  },
  RR: {
    label: 'Rear Right',
    shortLabel: 'RR',
    axle: 'rear',
    inflateRelayId: 7,
    deflateRelayId: 8,
  },
};

export const DEFAULT_PRESETS: RidePreset[] = [
  {
    id: 'aired-out',
    name: 'Aired Out',
    targetPsi: { FL: 0, FR: 0, RL: 0, RR: 0 },
  },
  {
    id: 'low-cruise',
    name: 'Low Cruise',
    targetPsi: { FL: 48, FR: 48, RL: 42, RR: 42 },
  },
  {
    id: 'ride-height',
    name: 'Ride Height',
    targetPsi: { FL: 72, FR: 72, RL: 64, RR: 64 },
  },
  {
    id: 'clearance',
    name: 'Full Lift',
    targetPsi: { FL: 110, FR: 110, RL: 105, RR: 105 },
  },
];

export const PROTOCOL_COMMANDS = [
  { cmd: '1 / a', target: 'Relay 1 (D2)', action: 'Front Left Inflate ON / OFF' },
  { cmd: '2 / b', target: 'Relay 2 (D3)', action: 'Front Left Deflate ON / OFF' },
  { cmd: '3 / c', target: 'Relay 3 (D4)', action: 'Front Right Inflate ON / OFF' },
  { cmd: '4 / d', target: 'Relay 4 (D5)', action: 'Front Right Deflate ON / OFF' },
  { cmd: '5 / e', target: 'Relay 5 (D6)', action: 'Rear Left Inflate ON / OFF' },
  { cmd: '6 / f', target: 'Relay 6 (D7)', action: 'Rear Left Deflate ON / OFF' },
  { cmd: '7 / g', target: 'Relay 7 (D8)', action: 'Rear Right Inflate ON / OFF' },
  { cmd: '8 / h', target: 'Relay 8 (D9)', action: 'Rear Right Deflate ON / OFF' },
  { cmd: 'U', target: 'CH 1, 3, 5, 7', action: 'All 4 Wheels Inflate Together' },
  { cmd: 'D', target: 'CH 2, 4, 6, 8', action: 'All 4 Wheels Deflate Together' },
  { cmd: 'F / G', target: 'CH 1,3 / 2,4', action: 'Front Axle Inflate / Deflate' },
  { cmd: 'R / S', target: 'CH 5,7 / 6,8', action: 'Rear Axle Inflate / Deflate' },
  { cmd: 'X', target: 'All 8 Relays', action: 'Master Stop — De-energize All Valves' },
  { cmd: '?', target: 'Telemetry', action: 'Reply with 8-bit relay state string' },
];

export interface BomItem {
  part: string;
  spec: string;
  qty: string;
  notes: string;
}

export const HARDWARE_BOM: BomItem[] = [
  {
    part: 'M5Stack Core2 for AWS',
    spec: 'ESP32-D0WDQ6-V3, built-in BLE GATT UART & 2.0" Touch LCD',
    qty: '1',
    notes: 'Acts as wireless M5 Core2 Bluetooth bridge & cockpit screen via Port C (GPIO13/14).',
  },
  {
    part: 'Arduino Nano V3',
    spec: 'ATmega328P, 5V logic, Mini-B or USB-C',
    qty: '1',
    notes: 'Use pins D2–D9 for 8-relay control and D10/D11 for M5 Core2 Port C UART.',
  },
  {
    part: '8-Channel 5V Relay Board',
    spec: 'Optocoupler isolated, 10A/30VDC contacts',
    qty: '1',
    notes: 'Remove JD-VCC jumper and feed coil power from external 5V buck.',
  },
  {
    part: '12V-to-5V Buck Converter',
    spec: '3A continuous automotive step-down regulator',
    qty: '1',
    notes: 'Powers relay coils, Arduino Nano 5V, and M5 Core2 AWS Grove 5V cleanly.',
  },
  {
    part: 'Resistors (1kΩ & 2kΩ)',
    spec: '1/4W metal film (or two 1kΩ in series for 2kΩ)',
    qty: '1 set',
    notes: 'Drops Arduino Nano 5V TX (D11) down to 3.3V safe level for M5Core2 GPIO13 RX.',
  },
  {
    part: '12V Solenoid Valve Block',
    spec: '8-valve air suspension manifold (4 intake, 4 exhaust)',
    qty: '1',
    notes: 'Add 1N4007 flyback diodes across each solenoid coil + 15A fuse.',
  },
];

export function generateArduinoSketch(config: SketchConfig): string {
  const activeLevel = config.activeLow ? 'LOW' : 'HIGH';
  const inactiveLevel = config.activeLow ? 'HIGH' : 'LOW';

  const serialInclude = config.useSoftwareSerial
    ? `#include <SoftwareSerial.h>\n\n// M5Stack Core2 AWS Port C UART (Nano D${config.rxPin} <- Core2 TX GPIO14, Nano D${config.txPin} -> Voltage Divider -> Core2 RX GPIO13)\nSoftwareSerial m5Serial(${config.rxPin}, ${config.txPin});`
    : `// Hardware Serial Mode (Disconnect M5 Core2 from D0/D1 before uploading sketch via USB!)\n#define m5Serial Serial`;

  const serialBegin = config.useSoftwareSerial
    ? `  Serial.begin(${config.baudRate});\n  m5Serial.begin(${config.baudRate});`
    : `  Serial.begin(${config.baudRate});`;

  return `/*
 * AeroNano 8-Channel Airlift Suspension Controller (Nano Manifold Driver)
 * Target Board : Arduino Nano (ATmega328P)
 * BT Bridge    : M5Stack Core2 for AWS via Port C UART (${config.baudRate} baud)
 * Relay Logic  : ${config.activeLow ? 'ACTIVE_LOW (Standard Optocoupler Board)' : 'ACTIVE_HIGH'}
 * Watchdog     : ${config.watchdogMs > 0 ? `${config.watchdogMs} ms auto-shutoff fail-safe` : 'Disabled'}
 */

${serialInclude}

// Relay Pin Mapping (D2 - D9)
const uint8_t RELAY_PINS[8] = {
  2, // CH1: Front Left  - Inflate
  3, // CH2: Front Left  - Deflate
  4, // CH3: Front Right - Inflate
  5, // CH4: Front Right - Deflate
  6, // CH5: Rear Left   - Inflate
  7, // CH6: Rear Left   - Deflate
  8, // CH7: Rear Right  - Inflate
  9  // CH8: Rear Right  - Deflate
};

#define RELAY_ON  ${activeLevel}
#define RELAY_OFF ${inactiveLevel}

const unsigned long WATCHDOG_TIMEOUT_MS = ${config.watchdogMs}UL;
bool relayState[8] = {false, false, false, false, false, false, false, false};
unsigned long lastCommandMillis = 0;

void writeRelay(uint8_t idx, bool energize) {
  if (idx >= 8) return;

  // Hardware Safety Interlock: never open Inflate & Deflate on the same corner
  if (energize) {
    uint8_t pairedIdx = (idx % 2 == 0) ? (idx + 1) : (idx - 1);
    if (relayState[pairedIdx]) {
      relayState[pairedIdx] = false;
      digitalWrite(RELAY_PINS[pairedIdx], RELAY_OFF);
    }
  }

  relayState[idx] = energize;
  digitalWrite(RELAY_PINS[idx], energize ? RELAY_ON : RELAY_OFF);
}

void allOff() {
  for (uint8_t i = 0; i < 8; i++) {
    relayState[i] = false;
    digitalWrite(RELAY_PINS[i], RELAY_OFF);
  }
}

void sendStateReport() {
  String report = "STATE:";
  for (uint8_t i = 0; i < 8; i++) {
    report += relayState[i] ? '1' : '0';
  }
  m5Serial.println(report);
${config.useSoftwareSerial ? '  Serial.println(report);' : ''}
}

void handleCommand(char cmd) {
  lastCommandMillis = millis();

  switch (cmd) {
    // Individual Corner Relays ON ('1'-'8')
    case '1': writeRelay(0, true);  break; // FL Inflate ON
    case '2': writeRelay(1, true);  break; // FL Deflate ON
    case '3': writeRelay(2, true);  break; // FR Inflate ON
    case '4': writeRelay(3, true);  break; // FR Deflate ON
    case '5': writeRelay(4, true);  break; // RL Inflate ON
    case '6': writeRelay(5, true);  break; // RL Deflate ON
    case '7': writeRelay(6, true);  break; // RR Inflate ON
    case '8': writeRelay(7, true);  break; // RR Deflate ON

    // Individual Corner Relays OFF ('a'-'h')
    case 'a': writeRelay(0, false); break; // FL Inflate OFF
    case 'b': writeRelay(1, false); break; // FL Deflate OFF
    case 'c': writeRelay(2, false); break; // FR Inflate OFF
    case 'd': writeRelay(3, false); break; // FR Deflate OFF
    case 'e': writeRelay(4, false); break; // RL Inflate OFF
    case 'f': writeRelay(5, false); break; // RL Deflate OFF
    case 'g': writeRelay(6, false); break; // RR Inflate OFF
    case 'h': writeRelay(7, false); break; // RR Deflate OFF

    // All 4 Wheels Together
    case 'U':
      writeRelay(0, true);  writeRelay(2, true);
      writeRelay(4, true);  writeRelay(6, true);
      break;
    case 'D':
      writeRelay(1, true);  writeRelay(3, true);
      writeRelay(5, true);  writeRelay(7, true);
      break;

    // Axle Pairs
    case 'F': writeRelay(0, true); writeRelay(2, true); break; // Front Up
    case 'G': writeRelay(1, true); writeRelay(3, true); break; // Front Down
    case 'R': writeRelay(4, true); writeRelay(6, true); break; // Rear Up
    case 'S': writeRelay(5, true); writeRelay(7, true); break; // Rear Down

    // Master Stop & Status Query
    case 'X':
      allOff();
      break;
    case '?':
      sendStateReport();
      return;
    default:
      return;
  }

  sendStateReport();
}

void setup() {
  // Initialize all relay outputs OFF before setting pinMode to prevent boot chatter
  for (uint8_t i = 0; i < 8; i++) {
    digitalWrite(RELAY_PINS[i], RELAY_OFF);
    pinMode(RELAY_PINS[i], OUTPUT);
  }
  allOff();

${serialBegin}
  lastCommandMillis = millis();
}

void loop() {
  while (m5Serial.available() > 0) {
    char c = (char)m5Serial.read();
    if (c != '\\r' && c != '\\n' && c != ' ') {
      handleCommand(c);
    }
  }

  // Fail-safe Watchdog: closes valves if any relay remains active beyond timeout
  if (WATCHDOG_TIMEOUT_MS > 0 && (millis() - lastCommandMillis > WATCHDOG_TIMEOUT_MS)) {
    bool anyActive = false;
    for (uint8_t i = 0; i < 8; i++) {
      if (relayState[i]) { anyActive = true; break; }
    }
    if (anyActive) {
      allOff();
      sendStateReport();
    }
  }
}
`;
}

export function generateM5Core2Sketch(config: M5Core2SketchConfig): string {
  const rxPin = config.uartPort === 'portC' ? 13 : 33;
  const txPin = config.uartPort === 'portC' ? 14 : 32;
  const portLabel =
    config.uartPort === 'portC' ? 'Port C Grove (Blue)' : 'Port A Grove (Red)';
  const rxWireColor = config.uartPort === 'portC' ? 'Yellow' : 'White';
  const txWireColor = config.uartPort === 'portC' ? 'White' : 'Yellow';
  const btName = config.bluetoothName.trim() || 'AeroNano-M5Core2';

  return `/*
 * AeroNano 8-Channel Airlift — M5Stack Core2 AWS Bluetooth Interface (BLE GATT UART)
 * Target Board : M5Stack Core2 for AWS (ESP32-D0WDQ6-V3)
 * Libraries    : M5Unified + M5GFX (Library Manager) + ESP32 BLE (Built into ESP32 Core)
 *
 * Verified Serial2 Connection (${portLabel}):
 *   - Core2 RX (GPIO${rxPin}, ${rxWireColor}) <--- 1k/2k Voltage Divider <--- Nano D11 (TX)
 *   - Core2 TX (GPIO${txPin}, ${txWireColor}) ------------------------------> Nano D10 (RX)
 *   - Core2 GND (Black) <--------------------------------------------------> Nano GND
 *   - Baud / Frame: ${config.baudRate} baud, SERIAL_8N1
 *
 * Bluetooth    : BLE Nordic UART Service advertised as "${btName}"
 * Onboard LED  : GPIO25 AWS LED glows solid BLUE when Bluetooth is connected (bright pulse on RX)
 * Touch UI     : 4 compact 104x36 buttons (Front = Green, Rear = Light Brown)
 */

#include <M5Unified.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define SERVICE_UUID           "${M5CORE2_BLE_SERVICE_UUID}"
#define CHARACTERISTIC_UUID_RX "${M5CORE2_BLE_RX_CHAR_UUID}"
#define CHARACTERISTIC_UUID_TX "${M5CORE2_BLE_TX_CHAR_UUID}"

const int NANO_RX_PIN = ${rxPin}; // ${portLabel} ${rxWireColor} -> from Nano D11 TX via 1k/2k divider
const int NANO_TX_PIN = ${txPin}; // ${portLabel} ${txWireColor} -> direct to Nano D10 RX
const long NANO_BAUD  = ${config.baudRate};
const char* BT_DEVICE_NAME = "${btName}";
const int AWS_LED_PIN = 25;       // M5Core2 AWS onboard SK6812 RGB LED bar

BLEServer* pServer = nullptr;
BLECharacteristic* pTxCharacteristic = nullptr;

portMUX_TYPE bleMux = portMUX_INITIALIZER_UNLOCKED;
String bleRxQueue = "";
volatile bool btConnected = false;
volatile bool btStateDirty = false;
volatile bool btDisconnectSafetyStop = false;
bool lastRenderedBtState = false;

String stateBits = "00000000";
String uartBuffer = "";
bool nanoLinkOk = false;
unsigned long lastNanoPingMs = 0;
int activeTouchIndex = -1;

bool btLedPulseActive = false;
unsigned long btLedPulseEndMs = 0;

// Compact 2x2 Touch Button Layout (320x240 IPS Display, 40px margins, 32px gap)
struct TouchBtn {
  int x, y, w, h;
  const char* label;
  char cmd;
  uint16_t idleColor;
  uint16_t activeColor;
};

// RGB565 colors: Front buttons = Green (0x1407 / 0x262B), Rear buttons = Light Brown (0x9B69 / 0xBC6D)
TouchBtn buttons[4] = {
  {40,  70, 104, 36, "FRONT UP",   'F', 0x1407, 0x262B},
  {176, 70, 104, 36, "FRONT DOWN", 'G', 0x1407, 0x262B},
  {40,  118, 104, 36, "REAR UP",   'R', 0x9B69, 0xBC6D},
  {176, 118, 104, 36, "REAR DOWN", 'S', 0x9B69, 0xBC6D}
};

void forwardToNano(char cmd) {
  Serial2.write((uint8_t)cmd);
}

void sendBleNotify(const String& line) {
  if (btConnected && pTxCharacteristic != nullptr) {
    String packet = line + "\\n";
    pTxCharacteristic->setValue((uint8_t*)packet.c_str(), packet.length());
    pTxCharacteristic->notify();
  }
}

void updateOnboardBleLed() {
  if (btConnected) {
    // Keep onboard AWS LED illuminated solid BLUE whenever Bluetooth is connected
    neopixelWrite(AWS_LED_PIN, 0, 80, 255);
    M5.Power.setLed(0);
  } else {
    neopixelWrite(AWS_LED_PIN, 0, 0, 0);
    M5.Power.setLed(0);
  }
}

void pulseBtRxLed() {
  M5.Power.setLed(255);
  neopixelWrite(AWS_LED_PIN, 120, 220, 255);
  btLedPulseActive = true;
  btLedPulseEndMs = millis() + 120UL;
}

void drawHeader() {
  // Top Title & Bluetooth Status Bar
  M5.Display.fillRect(0, 0, 320, 32, 0x10A3);
  M5.Display.setTextSize(1.5f, 1.5f);
  M5.Display.setTextColor(TFT_WHITE, 0x10A3);
  M5.Display.setCursor(10, 10);
  M5.Display.print("AeroNano");

  // Prominent Bluetooth Status Pill (Blue when connected)
  uint16_t pillBg = btConnected ? 0x02B5 : 0x2945;
  uint16_t pillBorder = btConnected ? 0x5DFF : TFT_YELLOW;
  uint16_t pillText = btConnected ? TFT_WHITE : TFT_YELLOW;
  M5.Display.fillRoundRect(148, 4, 162, 24, 6, pillBg);
  M5.Display.drawRoundRect(148, 4, 162, 24, 6, pillBorder);

  if (btConnected) {
    M5.Display.fillCircle(161, 16, 4, 0x5DFF);
  } else {
    M5.Display.drawCircle(161, 16, 4, TFT_YELLOW);
  }

  M5.Display.setTextSize(1.0f, 1.0f);
  M5.Display.setTextColor(pillText, pillBg);
  M5.Display.setCursor(172, 12);
  M5.Display.print(btConnected ? "BT: CONNECTED" : "BT: ADVERTISING");

  // Sub-header: BLE Device Name + Verified Serial2 Nano Link Status
  M5.Display.fillRect(0, 32, 320, 20, 0x0841);
  M5.Display.drawFastHLine(0, 52, 320, 0x2945);

  M5.Display.setTextSize(1.0f, 1.0f);
  M5.Display.setTextColor(TFT_LIGHTGREY, 0x0841);
  M5.Display.setCursor(10, 38);
  M5.Display.printf("%s", BT_DEVICE_NAME);

  M5.Display.setTextColor(nanoLinkOk ? TFT_GREEN : TFT_ORANGE, 0x0841);
  M5.Display.setCursor(198, 38);
  M5.Display.print(nanoLinkOk ? "NANO UART: OK" : "NANO UART: WAIT");
}

void drawButton(int idx, bool pressed) {
  TouchBtn& b = buttons[idx];
  uint16_t fill = pressed ? b.activeColor : b.idleColor;
  uint16_t border = pressed ? TFT_WHITE : 0xCE79;

  M5.Display.fillRoundRect(b.x, b.y, b.w, b.h, 6, fill);
  M5.Display.drawRoundRect(b.x, b.y, b.w, b.h, 6, border);
  if (pressed) {
    M5.Display.drawRoundRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, 5, TFT_WHITE);
  }

  M5.Display.setTextSize(1.2f, 1.35f);
  M5.Display.setTextColor(TFT_WHITE, fill);
  int tw = M5.Display.textWidth(b.label);
  int tx = b.x + (b.w - tw) / 2;
  int ty = b.y + (b.h - 11) / 2;
  M5.Display.setCursor(tx < b.x + 4 ? b.x + 4 : tx, ty);
  M5.Display.print(b.label);
}

void drawAllButtons() {
  for (int i = 0; i < 4; i++) {
    drawButton(i, i == activeTouchIndex);
  }
}

void drawRelayStrip() {
  M5.Display.drawFastHLine(0, 186, 320, 0x2945);
  M5.Display.fillRect(0, 187, 320, 53, TFT_BLACK);

  for (int i = 0; i < 8; i++) {
    bool on = (i < (int)stateBits.length()) && (stateBits[i] == '1');
    int bx = 10 + i * 38;
    // Relays 1-4 (Front) green when active, Relays 5-8 (Rear) light brown when active
    uint16_t activeBg = (i < 4) ? 0x1407 : 0x9B69;
    uint16_t bg = on ? activeBg : 0x18E4;
    uint16_t bd = on ? TFT_WHITE : 0x4208;
    M5.Display.fillRoundRect(bx, 196, 34, 34, 5, bg);
    M5.Display.drawRoundRect(bx, 196, 34, 34, 5, bd);
    M5.Display.setTextSize(1.0f, 1.0f);
    M5.Display.setTextColor(on ? TFT_WHITE : TFT_LIGHTGREY, bg);
    M5.Display.setCursor(bx + 10, 209);
    M5.Display.printf("R%d", i + 1);
  }
}

class AeroServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer* server) override {
    btConnected = true;
    btStateDirty = true;
  }

  void onDisconnect(BLEServer* server) override {
    btConnected = false;
    btStateDirty = true;
    btDisconnectSafetyStop = true;
    BLEDevice::startAdvertising();
  }
};

class AeroRxCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic* pCharacteristic) override {
    String rxValue = String(pCharacteristic->getValue().c_str());
    if (rxValue.length() > 0) {
      portENTER_CRITICAL(&bleMux);
      bleRxQueue += rxValue;
      portEXIT_CRITICAL(&bleMux);
    }
  }
};

void setup() {
  auto cfg = M5.config();
  cfg.serial_baudrate = 115200; // USB debug monitor only
  cfg.output_power = true;      // Enables 5V Grove Port & AWS LED bus power
  cfg.led_brightness = 0;       // Keep green status LED off until RX pulse
  M5.begin(cfg);

  updateOnboardBleLed();

  M5.Display.setRotation(1);
  M5.Display.fillScreen(TFT_BLACK);

  // Explicit Serial2 initialization for ${portLabel}
  Serial2.begin(NANO_BAUD, SERIAL_8N1, NANO_RX_PIN, NANO_TX_PIN);
  Serial.printf("[UART2] Serial2 active on RX GPIO%d, TX GPIO%d @ %ld baud\\n", NANO_RX_PIN, NANO_TX_PIN, NANO_BAUD);

  // Initialize ESP32 BLE GATT Nordic UART Service
  BLEDevice::init(BT_DEVICE_NAME);
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new AeroServerCallbacks());

  BLEService* pService = pServer->createService(SERVICE_UUID);

  pTxCharacteristic = pService->createCharacteristic(
    CHARACTERISTIC_UUID_TX,
    BLECharacteristic::PROPERTY_NOTIFY
  );
  pTxCharacteristic->addDescriptor(new BLE2902());

  BLECharacteristic* pRxCharacteristic = pService->createCharacteristic(
    CHARACTERISTIC_UUID_RX,
    BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR
  );
  pRxCharacteristic->setCallbacks(new AeroRxCallbacks());

  pService->start();

  BLEAdvertising* pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(true);
  pAdvertising->setMinPreferred(0x06);
  pAdvertising->setMinPreferred(0x12);
  BLEDevice::startAdvertising();
  Serial.printf("[BLE] Advertising as %s\\n", BT_DEVICE_NAME);

  drawHeader();
  drawAllButtons();
  drawRelayStrip();

  forwardToNano('?');
  lastNanoPingMs = millis();
}

void loop() {
  M5.update();

  // After a 120ms RX pulse, return onboard LED to solid BLUE (if connected) or OFF
  if (btLedPulseActive && (long)(millis() - btLedPulseEndMs) >= 0) {
    btLedPulseActive = false;
    updateOnboardBleLed();
  }

  if (btStateDirty) {
    btStateDirty = false;
    if (btConnected != lastRenderedBtState) {
      lastRenderedBtState = btConnected;
      updateOnboardBleLed();
      drawHeader();
      Serial.println(btConnected ? "[BLE] Client connected (Blue LED ON)" : "[BLE] Client disconnected");
    }
    if (btDisconnectSafetyStop) {
      btDisconnectSafetyStop = false;
      // Safety stop if phone drops BLE connection mid-hold
      forwardToNano('X');
    }
  }

  // Keep pinging Nano over Serial2 every 2.5s until first STATE: reply confirms link
  if (!nanoLinkOk && (millis() - lastNanoPingMs > 2500UL)) {
    lastNanoPingMs = millis();
    forwardToNano('?');
  }

  // 1. Forward incoming M5 Core2 BLE GATT commands -> Arduino Nano (Serial2)
  String pendingCmds = "";
  if (bleRxQueue.length() > 0) {
    portENTER_CRITICAL(&bleMux);
    pendingCmds = bleRxQueue;
    bleRxQueue = "";
    portEXIT_CRITICAL(&bleMux);
  }
  bool receivedBtCmd = false;
  for (int i = 0; i < (int)pendingCmds.length(); i++) {
    char c = pendingCmds[i];
    if (c != '\\r' && c != '\\n' && c != ' ') {
      if (c == '?') {
        // Immediate two-way BLE connectivity verification reply back to app
        sendBleNotify("M5:OK");
      }
      forwardToNano(c);
      receivedBtCmd = true;
    }
  }
  if (receivedBtCmd) {
    pulseBtRxLed();
  }

  // 2. Read Arduino Nano Serial2 telemetry -> Verify UART link, update LCD, notify BLE
  while (Serial2.available() > 0) {
    char c = (char)Serial2.read();
    if (c == '\\n') {
      uartBuffer.trim();
      if (uartBuffer.length() > 0) {
        if (!nanoLinkOk) {
          nanoLinkOk = true;
          drawHeader();
          Serial.println("[UART2] Arduino Nano link verified");
        }
        sendBleNotify(uartBuffer);
        if (uartBuffer.startsWith("STATE:") && uartBuffer.length() >= 14) {
          stateBits = uartBuffer.substring(6, 14);
          drawRelayStrip();
        }
      }
      uartBuffer = "";
    } else if (c != '\\r') {
      uartBuffer += c;
    }
  }

  // 3. Compact 4-Button M5Core2 Touchscreen Momentary Controls
  auto t = M5.Touch.getDetail();
  if (t.isPressed()) {
    if (activeTouchIndex == -1) {
      for (int i = 0; i < 4; i++) {
        TouchBtn& b = buttons[i];
        if (t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h) {
          activeTouchIndex = i;
          drawButton(i, true);
          forwardToNano(b.cmd);
          break;
        }
      }
    }
  } else if (activeTouchIndex != -1) {
    int prevIdx = activeTouchIndex;
    activeTouchIndex = -1;
    drawButton(prevIdx, false);
    forwardToNano('X');
  }

  // Optional center hardware capacitive button B acts as instant emergency All Off
  if (M5.BtnB.wasPressed()) {
    forwardToNano('X');
  }
}
`;
}
