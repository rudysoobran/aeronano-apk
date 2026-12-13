import type {
  AxleId,
  M5Core2SketchConfig,
  RelayChannel,
  RidePreset,
  SketchConfig,
} from '../types/suspension';

export const M5CORE2_BLE_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const M5CORE2_BLE_RX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
export const M5CORE2_BLE_TX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

export const RELAY_CHANNELS: RelayChannel[] = [
  {
    id: 1,
    arduinoPin: 'D2',
    axle: 'front',
    axleLabel: 'Front Axle',
    action: 'inflate',
    label: 'Front Inflate',
    onChar: '1',
    offChar: 'a',
    wireColor: '#059669',
  },
  {
    id: 2,
    arduinoPin: 'D3',
    axle: 'front',
    axleLabel: 'Front Axle',
    action: 'deflate',
    label: 'Front Deflate',
    onChar: '2',
    offChar: 'b',
    wireColor: '#D97706',
  },
  {
    id: 3,
    arduinoPin: 'D4',
    axle: 'rear',
    axleLabel: 'Rear Axle',
    action: 'inflate',
    label: 'Rear Inflate',
    onChar: '3',
    offChar: 'c',
    wireColor: '#059669',
  },
  {
    id: 4,
    arduinoPin: 'D5',
    axle: 'rear',
    axleLabel: 'Rear Axle',
    action: 'deflate',
    label: 'Rear Deflate',
    onChar: '4',
    offChar: 'd',
    wireColor: '#D97706',
  },
];

export const AXLE_META: Record<
  AxleId,
  {
    label: string;
    shortLabel: string;
    inflateRelayId: 1 | 3;
    deflateRelayId: 2 | 4;
  }
> = {
  front: {
    label: 'Front Axle (FL + FR)',
    shortLabel: 'FRONT',
    inflateRelayId: 1,
    deflateRelayId: 2,
  },
  rear: {
    label: 'Rear Axle (RL + RR)',
    shortLabel: 'REAR',
    inflateRelayId: 3,
    deflateRelayId: 4,
  },
};

export const DEFAULT_PRESETS: RidePreset[] = [
  {
    id: 'aired-out',
    name: 'Aired Out',
    targetPsi: { front: 0, rear: 0 },
  },
  {
    id: 'low-cruise',
    name: 'Low Cruise',
    targetPsi: { front: 48, rear: 42 },
  },
  {
    id: 'ride-height',
    name: 'Ride Height',
    targetPsi: { front: 72, rear: 64 },
  },
  {
    id: 'clearance',
    name: 'Full Lift',
    targetPsi: { front: 110, rear: 105 },
  },
];

export const PROTOCOL_COMMANDS = [
  { cmd: '1 / a', target: 'Relay 1 (D2)', action: 'Front Axle Inflate ON / OFF' },
  { cmd: '2 / b', target: 'Relay 2 (D3)', action: 'Front Axle Deflate ON / OFF' },
  { cmd: '3 / c', target: 'Relay 3 (D4)', action: 'Rear Axle Inflate ON / OFF' },
  { cmd: '4 / d', target: 'Relay 4 (D5)', action: 'Rear Axle Deflate ON / OFF' },
  { cmd: 'F / f', target: 'Relay 1 (D2)', action: 'Front Up ON / OFF (M5 Button)' },
  { cmd: 'G / g', target: 'Relay 2 (D3)', action: 'Front Down ON / OFF (M5 Button)' },
  { cmd: 'R / r', target: 'Relay 3 (D4)', action: 'Rear Up ON / OFF (M5 Button)' },
  { cmd: 'S / s', target: 'Relay 4 (D5)', action: 'Rear Down ON / OFF (M5 Button)' },
  { cmd: 'U', target: 'CH 1 & CH 3', action: 'Front + Rear Axles Inflate Together' },
  { cmd: 'D', target: 'CH 2 & CH 4', action: 'Front + Rear Axles Deflate Together' },
  { cmd: 'X', target: 'All 4 Relays', action: 'Master Stop — De-energize All Valves' },
  { cmd: '?', target: 'Telemetry', action: 'Reply with 4-bit relay state string' },
  { cmd: 'VOICE:LISTEN', target: 'M5 → App BLE', action: 'Trigger Phone Voice Command from M5 Core2' },
  { cmd: '+ / -', target: 'M5 Speaker', action: 'Play Raise (+) / Lower (-) Voice Confirmation Chime' },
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
    spec: 'ESP32-D0WDQ6-V3, built-in BLE GATT UART, PDM Mic & 2.0" Touch LCD',
    qty: '1',
    notes: 'Acts as wireless M5 Core2 Bluetooth bridge, voice trigger & cockpit screen via Port C (GPIO13/14).',
  },
  {
    part: 'Arduino Uno R3',
    spec: 'ATmega328P, 5V logic, USB-B',
    qty: '1',
    notes: 'Pins D2–D5 feed ULN2003 IN1–IN4 (Active HIGH); D10/D11 connect M5 Core2 Port C UART.',
  },
  {
    part: 'ULN2003 Stepper Driver Module',
    spec: '7-Ch Darlington sink array (500mA/ch, built-in clamp diodes + A–D LEDs)',
    qty: '1',
    notes: 'Feed +5V & GND to power pins (keep 5–12V jumper installed); OUT1–OUT4 sink 4 relay coils to GND.',
  },
  {
    part: '5V SPDT Automotive / Cube Relays',
    spec: '5V coil (~70–90mA), 10A–30A contacts (COM / NO)',
    qty: '4',
    notes: 'Tie all 4 relay Coil+ pins to +5V (ULN2003 COM); connect each Coil- pin to ULN2003 OUT1–OUT4.',
  },
  {
    part: '12V-to-5V Buck Converter',
    spec: '3A continuous automotive step-down regulator',
    qty: '1',
    notes: 'Powers the 4x 5V relay coils, ULN2003 +5V/COM rail, Arduino Uno 5V, and M5 Core2 AWS Grove 5V.',
  },
  {
    part: 'Resistors (1kΩ & 2kΩ)',
    spec: '1/4W metal film (or two 1kΩ in series for 2kΩ)',
    qty: '1 set',
    notes: 'Drops Arduino Uno 5V TX (D11) down to 3.3V safe level for M5Core2 GPIO13 RX.',
  },
  {
    part: '12V Solenoid Valve Block',
    spec: '4-valve air suspension manifold (2 intake, 2 exhaust)',
    qty: '1',
    notes: 'Feeds Front (FL+FR tee) and Rear (RL+RR tee) axles. Add 1N4007 flyback diodes + 15A fuse.',
  },
];

export function generateArduinoSketch(config: SketchConfig): string {
  const activeLevel = config.activeLow ? 'LOW' : 'HIGH';
  const inactiveLevel = config.activeLow ? 'HIGH' : 'LOW';

  const serialInclude = config.useSoftwareSerial
    ? `#include <SoftwareSerial.h>\n\n// M5Stack Core2 AWS Port C UART (Uno D${config.rxPin} <- Core2 TX GPIO14, Uno D${config.txPin} -> Voltage Divider -> Core2 RX GPIO13)\nSoftwareSerial m5Serial(${config.rxPin}, ${config.txPin});`
    : `// Hardware Serial Mode (Disconnect M5 Core2 from D0/D1 before uploading sketch via USB!)\n#define m5Serial Serial`;

  const serialBegin = config.useSoftwareSerial
    ? `  Serial.begin(${config.baudRate});\n  m5Serial.begin(${config.baudRate});`
    : `  Serial.begin(${config.baudRate});`;

  return `/*
 * AirNano 4-Channel Airlift Suspension Controller (Arduino Uno + ULN2003 Driver)
 * Target Board : Arduino Uno (ATmega328P)
 * Relay Driver : ULN2003 Stepper Driver Module (IN1–IN4 from D2–D5 -> OUT1–OUT4 sink 4x 5V relay coils)
 * BT Bridge    : M5Stack Core2 for AWS via Port C UART (${config.baudRate} baud)
 * Input Logic  : ${config.activeLow ? 'ACTIVE_LOW (Optocoupler Board)' : 'ACTIVE_HIGH (ULN2003 Darlington Inputs IN1–IN4)'}
 * Watchdog     : ${config.watchdogMs > 0 ? `${config.watchdogMs} ms auto-shutoff fail-safe` : 'Disabled'}
 */

${serialInclude}

// Arduino Uno D2-D5 -> ULN2003 IN1-IN4 -> OUT1-OUT4 (Low-side sink for 4x 5V Relay Coils)
const uint8_t RELAY_PINS[4] = {
  2, // ULN2003 IN1 / OUT1 -> CH1: Front Axle - Inflate Relay Coil (-)
  3, // ULN2003 IN2 / OUT2 -> CH2: Front Axle - Deflate Relay Coil (-)
  4, // ULN2003 IN3 / OUT3 -> CH3: Rear Axle  - Inflate Relay Coil (-)
  5  // ULN2003 IN4 / OUT4 -> CH4: Rear Axle  - Deflate Relay Coil (-)
};

#define RELAY_ON  ${activeLevel}
#define RELAY_OFF ${inactiveLevel}

const unsigned long WATCHDOG_TIMEOUT_MS = ${config.watchdogMs}UL;
bool relayState[4] = {false, false, false, false};
unsigned long lastCommandMillis = 0;

void writeRelay(uint8_t idx, bool energize) {
  if (idx >= 4) return;

  // Hardware Safety Interlock: never open Inflate & Deflate on the same axle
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
  for (uint8_t i = 0; i < 4; i++) {
    relayState[i] = false;
    digitalWrite(RELAY_PINS[i], RELAY_OFF);
  }
}

void sendStateReport() {
  String report = "STATE:";
  for (uint8_t i = 0; i < 4; i++) {
    report += relayState[i] ? '1' : '0';
  }
  m5Serial.println(report);
${config.useSoftwareSerial ? '  Serial.println(report);' : ''}
}

void handleCommand(char cmd) {
  lastCommandMillis = millis();

  switch (cmd) {
    // Individual Axle Relays ON ('1'-'4' and M5 Core2 F/G/R/S)
    case '1':
    case 'F': writeRelay(0, true);  break; // Front Inflate ON
    case '2':
    case 'G': writeRelay(1, true);  break; // Front Deflate ON
    case '3':
    case 'R': writeRelay(2, true);  break; // Rear Inflate ON
    case '4':
    case 'S': writeRelay(3, true);  break; // Rear Deflate ON

    // Individual Axle Relays OFF ('a'-'d' and f/g/r/s)
    case 'a':
    case 'f': writeRelay(0, false); break; // Front Inflate OFF
    case 'b':
    case 'g': writeRelay(1, false); break; // Front Deflate OFF
    case 'c':
    case 'r': writeRelay(2, false); break; // Rear Inflate OFF
    case 'd':
    case 's': writeRelay(3, false); break; // Rear Deflate OFF

    // Both Axles Together
    case 'U':
      writeRelay(0, true);
      writeRelay(2, true);
      break;
    case 'D':
      writeRelay(1, true);
      writeRelay(3, true);
      break;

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
  // Initialize all 4 relay outputs OFF before setting pinMode to prevent boot chatter
  for (uint8_t i = 0; i < 4; i++) {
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
    for (uint8_t i = 0; i < 4; i++) {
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
  const btName = config.bluetoothName.trim() || 'AirNano-M5Core2';

  return `/*
 * AirNano 4-Channel Airlift — M5Stack Core2 AWS Bluetooth & Voice Interface
 * Target Board : M5Stack Core2 for AWS (ESP32-D0WDQ6-V3)
 * Libraries    : M5Unified + M5GFX (Library Manager) + ESP32 BLE (Built into ESP32 Core)
 *
 * Verified Serial2 Connection (${portLabel}):
 *   - Core2 RX (GPIO${rxPin}, ${rxWireColor}) <--- 1k/2k Voltage Divider <--- Arduino Uno D11 (TX)
 *   - Core2 TX (GPIO${txPin}, ${txWireColor}) ------------------------------> Arduino Uno D10 (RX)
 *   - Core2 GND (Black) <--------------------------------------------------> Arduino Uno GND
 *   - Baud / Frame: ${config.baudRate} baud, SERIAL_8N1
 *
 * Bluetooth    : BLE Nordic UART Service advertised as "${btName}"
 * Onboard LED  : GPIO25 AWS LED glows solid BLUE when Bluetooth is connected (bright pulse on RX)
 * Voice UI     : BtnA triggers Voice Listen ("Front Up / Down, Rear Up / Down, All Up / Down, Stop")
 *                BtnC toggles Hands-Free M5.Mic Wake Detection; M5.Speaker plays confirmation chimes
 * Touch UI     : 4 compact 104x36 buttons (Front = Green, Rear = Light Brown) for 4-Relay Uno
 */

#include <M5Unified.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <math.h>

#define SERVICE_UUID           "${M5CORE2_BLE_SERVICE_UUID}"
#define CHARACTERISTIC_UUID_RX "${M5CORE2_BLE_RX_CHAR_UUID}"
#define CHARACTERISTIC_UUID_TX "${M5CORE2_BLE_TX_CHAR_UUID}"

const int UNO_RX_PIN = ${rxPin}; // ${portLabel} ${rxWireColor} -> from Uno D11 TX via 1k/2k divider
const int UNO_TX_PIN = ${txPin}; // ${portLabel} ${txWireColor} -> direct to Uno D10 RX
const long UNO_BAUD  = ${config.baudRate};
const char* BT_DEVICE_NAME = "${btName}";
const int AWS_LED_PIN = 25;       // M5Core2 AWS onboard SK6812 RGB LED bar

// Built-in SPM1423 PDM Microphone Wake Settings (M5.Mic & M5.Speaker share I2S0 on Core2)
const int MIC_SAMPLE_LEN = 160;
const int VOICE_RMS_THRESHOLD = 950;
int16_t micBuffer[MIC_SAMPLE_LEN];

BLEServer* pServer = nullptr;
BLECharacteristic* pTxCharacteristic = nullptr;

portMUX_TYPE bleMux = portMUX_INITIALIZER_UNLOCKED;
String bleRxQueue = "";
volatile bool btConnected = false;
volatile bool btStateDirty = false;
volatile bool btDisconnectSafetyStop = false;
bool lastRenderedBtState = false;

String stateBits = "0000";
String uartBuffer = "";
bool unoLinkOk = false;
unsigned long lastUnoPingMs = 0;
int activeTouchIndex = -1;

bool btLedPulseActive = false;
unsigned long btLedPulseEndMs = 0;

bool micWakeEnabled = false;
bool voiceBannerActive = false;
unsigned long voiceBannerEndMs = 0;
unsigned long lastVoiceTriggerMs = 0;
String voiceBannerText = "BtnA: VOICE  |  BtnC: MIC OFF";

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
  {40,  116, 104, 36, "REAR UP",   'R', 0x9B69, 0xBC6D},
  {176, 116, 104, 36, "REAR DOWN", 'S', 0x9B69, 0xBC6D}
};

void forwardToUno(char cmd) {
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
  if (voiceBannerActive) {
    // Cyan-Violet indicator while listening for a voice command
    neopixelWrite(AWS_LED_PIN, 140, 60, 255);
    M5.Power.setLed(0);
  } else if (btConnected) {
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

// Safely switch shared I2S0 bus on M5Core2 from M5.Mic -> M5.Speaker for chimes
void playSpeakerChime(int toneCount, uint16_t f1, uint16_t f2) {
  M5.Mic.end();
  M5.Speaker.begin();
  M5.Speaker.setVolume(90);
  M5.Speaker.tone(f1, 75);
  delay(90);
  if (toneCount > 1) {
    M5.Speaker.tone(f2, 95);
    delay(110);
  }
  M5.Speaker.end();
  if (micWakeEnabled) {
    M5.Mic.begin();
  }
}

void drawVoiceStrip() {
  uint16_t bg = voiceBannerActive ? 0x2088 : 0x0841;
  uint16_t fg = voiceBannerActive ? 0x5DFF : (micWakeEnabled ? TFT_GREEN : TFT_LIGHTGREY);
  M5.Display.fillRect(0, 158, 320, 24, bg);
  M5.Display.setTextSize(1.0f, 1.0f);
  M5.Display.setTextColor(fg, bg);
  M5.Display.setCursor(14, 166);
  if (voiceBannerActive) {
    M5.Display.print(voiceBannerText);
  } else {
    M5.Display.printf("BtnA: VOICE   BtnB: OFF   BtnC: MIC %s", micWakeEnabled ? "ON" : "OFF");
  }
}

void triggerVoiceListenFromM5(const char* reason) {
  unsigned long now = millis();
  if (now - lastVoiceTriggerMs < 2000UL) return;
  lastVoiceTriggerMs = now;

  voiceBannerActive = true;
  voiceBannerEndMs = now + 3800UL;
  voiceBannerText = btConnected ? "VOICE: SPEAK RAISE / LOWER..." : "VOICE: CONNECT APP BLUETOOTH";
  updateOnboardBleLed();
  drawVoiceStrip();
  playSpeakerChime(1, 1046, 0);

  if (btConnected) {
    sendBleNotify("VOICE:LISTEN");
    Serial.printf("[VOICE] Triggered (%s) -> BLE VOICE:LISTEN\\n", reason);
  }
}

void drawHeader() {
  // Top Title & Bluetooth Status Bar
  M5.Display.fillRect(0, 0, 320, 32, 0x10A3);
  M5.Display.setTextSize(1.5f, 1.5f);
  M5.Display.setTextColor(TFT_WHITE, 0x10A3);
  M5.Display.setCursor(10, 10);
  M5.Display.print("AirNano");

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

  // Sub-header: BLE Device Name + Verified Serial2 Arduino Uno Link Status
  M5.Display.fillRect(0, 32, 320, 20, 0x0841);
  M5.Display.drawFastHLine(0, 52, 320, 0x2945);

  M5.Display.setTextSize(1.0f, 1.0f);
  M5.Display.setTextColor(TFT_LIGHTGREY, 0x0841);
  M5.Display.setCursor(10, 38);
  M5.Display.printf("%s", BT_DEVICE_NAME);

  M5.Display.setTextColor(unoLinkOk ? TFT_GREEN : TFT_ORANGE, 0x0841);
  M5.Display.setCursor(204, 38);
  M5.Display.print(unoLinkOk ? "UNO UART: OK" : "UNO UART: WAIT");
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

  const char* tags[4] = {"R1 F+", "R2 F-", "R3 R+", "R4 R-"};
  for (int i = 0; i < 4; i++) {
    bool on = (i < (int)stateBits.length()) && (stateBits[i] == '1');
    int bx = 16 + i * 74;
    // Relays 1-2 (Front) green when active, Relays 3-4 (Rear) light brown when active
    uint16_t activeBg = (i < 2) ? 0x1407 : 0x9B69;
    uint16_t bg = on ? activeBg : 0x18E4;
    uint16_t bd = on ? TFT_WHITE : 0x4208;
    M5.Display.fillRoundRect(bx, 196, 66, 34, 5, bg);
    M5.Display.drawRoundRect(bx, 196, 66, 34, 5, bd);
    M5.Display.setTextSize(1.0f, 1.0f);
    M5.Display.setTextColor(on ? TFT_WHITE : TFT_LIGHTGREY, bg);
    M5.Display.setCursor(bx + 15, 209);
    M5.Display.print(tags[i]);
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
  M5.Speaker.end();             // Ensure shared I2S0 bus starts clean

  updateOnboardBleLed();

  M5.Display.setRotation(1);
  M5.Display.fillScreen(TFT_BLACK);

  // Explicit Serial2 initialization for ${portLabel}
  Serial2.begin(UNO_BAUD, SERIAL_8N1, UNO_RX_PIN, UNO_TX_PIN);
  Serial.printf("[UART2] Serial2 active on RX GPIO%d, TX GPIO%d @ %ld baud\\n", UNO_RX_PIN, UNO_TX_PIN, UNO_BAUD);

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
  drawVoiceStrip();
  drawRelayStrip();

  forwardToUno('?');
  lastUnoPingMs = millis();
}

void loop() {
  M5.update();

  // Clear temporary voice listening banner after timeout
  if (voiceBannerActive && (long)(millis() - voiceBannerEndMs) >= 0) {
    voiceBannerActive = false;
    updateOnboardBleLed();
    drawVoiceStrip();
  }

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
      forwardToUno('X');
    }
  }

  // Keep pinging Arduino Uno over Serial2 every 2.5s until first STATE: reply confirms link
  if (!unoLinkOk && (millis() - lastUnoPingMs > 2500UL)) {
    lastUnoPingMs = millis();
    forwardToUno('?');
  }

  // 1. Forward incoming M5 Core2 BLE GATT commands -> Arduino Uno (Serial2)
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
      if (c == '+') {
        // Voice Raise audio confirmation chime (do not forward to Uno)
        voiceBannerActive = true;
        voiceBannerEndMs = millis() + 1800UL;
        voiceBannerText = "VOICE CMD: RAISING";
        drawVoiceStrip();
        playSpeakerChime(2, 880, 1320);
        receivedBtCmd = true;
        continue;
      }
      if (c == '-') {
        // Voice Lower audio confirmation chime (do not forward to Uno)
        voiceBannerActive = true;
        voiceBannerEndMs = millis() + 1800UL;
        voiceBannerText = "VOICE CMD: LOWERING";
        drawVoiceStrip();
        playSpeakerChime(2, 880, 520);
        receivedBtCmd = true;
        continue;
      }
      if (c == '?') {
        // Immediate two-way BLE connectivity verification reply back to app
        sendBleNotify("M5:OK");
      }
      forwardToUno(c);
      receivedBtCmd = true;
    }
  }
  if (receivedBtCmd) {
    pulseBtRxLed();
  }

  // 2. Read Arduino Uno Serial2 telemetry -> Verify UART link, update LCD, notify BLE
  while (Serial2.available() > 0) {
    char c = (char)Serial2.read();
    if (c == '\\n') {
      uartBuffer.trim();
      if (uartBuffer.length() > 0) {
        if (!unoLinkOk) {
          unoLinkOk = true;
          drawHeader();
          Serial.println("[UART2] Arduino Uno link verified");
        }
        sendBleNotify(uartBuffer);
        if (uartBuffer.startsWith("STATE:") && uartBuffer.length() >= 10) {
          stateBits = uartBuffer.substring(6, 10);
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
          forwardToUno(b.cmd);
          break;
        }
      }
    }
  } else if (activeTouchIndex != -1) {
    int prevIdx = activeTouchIndex;
    activeTouchIndex = -1;
    drawButton(prevIdx, false);
    forwardToUno('X');
  }

  // 4. Capacitive Bottom Dots: BtnA = Voice Command, BtnB = All Off, BtnC = Toggle M5.Mic Wake
  if (M5.BtnA.wasPressed()) {
    triggerVoiceListenFromM5("BtnA");
  }
  if (M5.BtnB.wasPressed()) {
    forwardToUno('X');
    playSpeakerChime(1, 520, 0);
  }
  if (M5.BtnC.wasPressed()) {
    micWakeEnabled = !micWakeEnabled;
    if (micWakeEnabled) {
      M5.Speaker.end();
      M5.Mic.begin();
    } else {
      M5.Mic.end();
    }
    drawVoiceStrip();
  }

  // 5. Optional Hands-Free Built-in M5.Mic Voice Energy Trigger
  if (micWakeEnabled && !voiceBannerActive && (millis() - lastVoiceTriggerMs > 2500UL)) {
    if (M5.Mic.record(micBuffer, MIC_SAMPLE_LEN, 16000)) {
      int64_t sumSq = 0;
      for (int i = 0; i < MIC_SAMPLE_LEN; i++) {
        int32_t s = micBuffer[i];
        sumSq += (int64_t)s * s;
      }
      int rms = (int)sqrt((double)sumSq / MIC_SAMPLE_LEN);
      if (rms >= VOICE_RMS_THRESHOLD) {
        triggerVoiceListenFromM5("M5.Mic");
      }
    }
  }
}
`;
}
