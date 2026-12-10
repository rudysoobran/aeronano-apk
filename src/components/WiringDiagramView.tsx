import { useState } from 'react';
import { HARDWARE_BOM, RELAY_CHANNELS } from '../data/hardwareConfig';

type CircuitLayer = 'all' | 'bluetooth' | 'relays' | 'power';

export function WiringDiagramView() {
  const [layer, setLayer] = useState<CircuitLayer>('all');

  const opacityFor = (target: CircuitLayer) => {
    if (layer === 'all' || layer === target) return 1;
    return 0.16;
  };

  return (
    <div className="space-y-6">
      {/* Header & Layer Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Complete Electrical Wiring Schematic
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Arduino Nano · HC-05 Bluetooth (with 5V-to-3.3V divider) · 8-Channel Relay Board · 12V Valve Block
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label="Highlight schematic circuit layer"
          >
            {(
              [
                { id: 'all', label: 'All Circuits' },
                { id: 'bluetooth', label: 'HC-05 UART' },
                { id: 'relays', label: 'Relays (D2–D9)' },
                { id: 'power', label: '12V Power & Solenoids' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={layer === tab.id}
                onClick={() => setLayer(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  layer === tab.id
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Precision SVG Schematic */}
        <div className="pt-4 overflow-x-auto">
          <svg
            viewBox="0 0 1060 560"
            className="w-full min-w-[840px] h-auto"
            role="img"
            aria-label="Wiring schematic connecting 12V vehicle power, buck converter, Arduino Nano, HC-05 Bluetooth module with resistor divider, 8-channel relay board, and 8 airlift solenoid valves"
          >
            <defs>
              <pattern
                id="schematic-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="1060" height="560" rx="8" fill="#FFFFFF" />
            <rect width="1060" height="560" rx="8" fill="url(#schematic-grid)" />

            {/* ================= POWER SECTION ================= */}
            <g style={{ opacity: opacityFor('power'), transition: 'opacity 150ms' }}>
              {/* 12V Battery / IGN Source */}
              <rect
                x="28"
                y="36"
                width="175"
                height="96"
                rx="8"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.5"
              />
              <text x="42" y="58" className="fill-slate-900 text-[12px] font-semibold">
                12V Automotive Power
              </text>
              <text x="42" y="76" className="fill-slate-500 text-[10px] font-mono">
                +12V IGN Switched
              </text>
              <text x="42" y="94" className="fill-red-600 text-[10px] font-mono font-semibold">
                15A Inline Fuse
              </text>
              <text x="42" y="114" className="fill-slate-600 text-[10px] font-mono">
                Chassis GND (-)
              </text>

              {/* 12V -> 5V Buck Converter */}
              <rect
                x="28"
                y="185"
                width="175"
                height="108"
                rx="8"
                fill="#FFFFFF"
                stroke="#475569"
                strokeWidth="1.5"
              />
              <text x="42" y="207" className="fill-slate-900 text-[12px] font-semibold">
                12V → 5V Buck (3A)
              </text>
              <text x="42" y="227" className="fill-slate-500 text-[10px] font-mono">
                IN+ : 12V Fused
              </text>
              <text x="42" y="245" className="fill-slate-500 text-[10px] font-mono">
                OUT+: Regulated 5.0V
              </text>
              <text x="42" y="263" className="fill-slate-500 text-[10px] font-mono">
                GND : Common Ground
              </text>
              <text x="42" y="281" className="fill-emerald-700 text-[9px] font-sans">
                Powers Nano 5V &amp; Relay JD-VCC
              </text>

              {/* +12V Red Bus down to Buck & over to Solenoid COM rail */}
              <path
                d="M 203 72 L 240 72 L 240 223 L 203 223"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2.5"
              />
              {/* +12V Bus across top to Relay COM terminals */}
              <path
                d="M 240 72 L 240 24 L 800 24 L 800 100"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2.5"
              />
              <text x="480" y="18" className="fill-red-600 text-[10px] font-mono font-semibold">
                +12V FUSED SUPPLY RAIL (16 AWG) → RELAY COM TERMINALS
              </text>

              {/* Regulated 5V Rail from Buck to Nano 5V & Relay JD-VCC */}
              <path
                d="M 203 242 L 260 242 L 260 446 L 310 446"
                fill="none"
                stroke="#EF4444"
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <text x="266" y="438" className="fill-red-600 text-[9px] font-mono">
                5V Regulated
              </text>

              {/* 5V Rail to Relay JD-VCC */}
              <path
                d="M 260 446 L 260 515 L 612 515 L 612 480"
                fill="none"
                stroke="#EF4444"
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <text x="360" y="508" className="fill-red-600 text-[9px] font-mono">
                JD-VCC (5V Relay Coils — Remove VCC/JD-VCC Jumper)
              </text>

              {/* Common Ground Bus */}
              <path
                d="M 203 110 L 222 110 L 222 260 L 203 260"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2"
              />
              <path
                d="M 222 260 L 222 536 L 642 536 L 642 480"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2"
              />
              <path
                d="M 222 468 L 310 468"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2"
              />
              <text x="360" y="550" className="fill-slate-700 text-[9px] font-mono">
                COMMON GROUND (GND) — Shared across 12V Battery, Buck, Nano, HC-05 &amp; Relay Board
              </text>
            </g>

            {/* ================= HC-05 BLUETOOTH MODULE ================= */}
            <g style={{ opacity: opacityFor('bluetooth'), transition: 'opacity 150ms' }}>
              <rect
                x="310"
                y="46"
                width="200"
                height="136"
                rx="8"
                fill="#FFFFFF"
                stroke="#2563EB"
                strokeWidth="1.75"
              />
              <text x="326" y="68" className="fill-slate-900 text-[12px] font-semibold">
                HC-05 Bluetooth Module
              </text>
              <text x="326" y="84" className="fill-blue-600 text-[10px] font-mono">
                UART SPP · 9600 Baud
              </text>

              {/* Pins on HC-05 */}
              <text x="326" y="108" className="fill-slate-700 text-[10px] font-mono">
                VCC (5V)
              </text>
              <text x="326" y="126" className="fill-slate-700 text-[10px] font-mono">
                GND
              </text>
              <text x="326" y="146" className="fill-slate-700 text-[10px] font-mono">
                TXD (3.3V Out)
              </text>
              <text x="326" y="166" className="fill-slate-700 text-[10px] font-mono">
                RXD (3.3V Max!)
              </text>

              {/* HC-05 VCC to Nano 5V */}
              <path
                d="M 310 104 L 278 104 L 278 446 L 310 446"
                fill="none"
                stroke="#EF4444"
                strokeWidth="1.75"
              />
              {/* HC-05 GND to GND */}
              <path
                d="M 310 122 L 290 122 L 290 468 L 310 468"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.75"
              />

              {/* TXD -> Nano D10 */}
              <path
                d="M 510 142 L 542 142 L 542 406 L 510 406"
                fill="none"
                stroke="#16A34A"
                strokeWidth="2"
              />
              <text x="548" y="268" className="fill-emerald-700 text-[9px] font-mono">
                TXD → D10 (RX)
              </text>

              {/* Nano D11 -> Voltage Divider -> HC-05 RXD */}
              <path
                d="M 510 426 L 566 426 L 566 196"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2"
              />
              {/* 1k Resistor */}
              <rect
                x="552"
                y="162"
                width="28"
                height="34"
                rx="4"
                fill="#EFF6FF"
                stroke="#2563EB"
                strokeWidth="1.25"
              />
              <text x="566" y="182" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono font-semibold">
                1kΩ
              </text>
              {/* Wire from 1k to HC-05 RXD */}
              <path
                d="M 552 162 L 510 162"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2"
              />
              {/* 2k Resistor to GND */}
              <path
                d="M 534 162 L 534 198"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.5"
              />
              <rect
                x="520"
                y="198"
                width="28"
                height="32"
                rx="4"
                fill="#F8FAFC"
                stroke="#475569"
                strokeWidth="1.25"
              />
              <text x="534" y="217" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono font-semibold">
                2kΩ
              </text>
              <path
                d="M 534 230 L 534 244 L 518 244"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.5"
              />
              <text x="506" y="247" textAnchor="end" className="fill-slate-700 text-[8px] font-mono">
                GND
              </text>
              <text x="572" y="216" className="fill-blue-700 text-[9px] font-sans font-medium">
                5V→3.3V Divider
              </text>
            </g>

            {/* ================= ARDUINO NANO ================= */}
            <rect
              x="310"
              y="220"
              width="200"
              height="270"
              rx="8"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.75"
            />
            <text x="326" y="244" className="fill-slate-900 text-[13px] font-semibold">
              Arduino Nano V3
            </text>
            <text x="326" y="259" className="fill-slate-500 text-[10px] font-mono">
              ATmega328P · 5V Logic
            </text>

            {/* Left Power Pins on Nano */}
            <text x="324" y="450" className="fill-red-600 text-[10px] font-mono font-semibold">
              5V
            </text>
            <text x="324" y="472" className="fill-slate-900 text-[10px] font-mono font-semibold">
              GND
            </text>

            {/* Right Digital Pins D2 - D11 on Nano */}
            {RELAY_CHANNELS.map((ch, i) => {
              const y = 282 + i * 16;
              return (
                <g key={ch.id}>
                  <text
                    x="496"
                    y={y}
                    textAnchor="end"
                    className="fill-slate-800 text-[10px] font-mono font-medium"
                  >
                    {ch.arduinoPin}
                  </text>
                </g>
              );
            })}
            <text x="496" y="410" textAnchor="end" className="fill-emerald-700 text-[10px] font-mono font-semibold">
              D10 (RX)
            </text>
            <text x="496" y="430" textAnchor="end" className="fill-blue-600 text-[10px] font-mono font-semibold">
              D11 (TX)
            </text>

            {/* ================= RELAY SIGNAL BUS D2-D9 ================= */}
            <g style={{ opacity: opacityFor('relays'), transition: 'opacity 150ms' }}>
              {RELAY_CHANNELS.map((ch, i) => {
                const y = 278 + i * 16;
                const relayY = 128 + i * 38;
                const elbowX = 594 - i * 4;
                const wireColor = ch.action === 'inflate' ? '#2563EB' : '#D97706';

                return (
                  <g key={`wire-${ch.id}`}>
                    <path
                      d={`M 510 ${y} L ${elbowX} ${y} L ${elbowX} ${relayY} L 610 ${relayY}`}
                      fill="none"
                      stroke={wireColor}
                      strokeWidth="1.75"
                    />
                    <circle cx="510" cy={y} r="2.5" fill={wireColor} />
                    <circle cx="610" cy={relayY} r="2.5" fill={wireColor} />
                  </g>
                );
              })}
            </g>

            {/* ================= 8-CHANNEL RELAY BOARD ================= */}
            <rect
              x="610"
              y="92"
              width="210"
              height="388"
              rx="8"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.75"
            />
            <text x="624" y="112" className="fill-slate-900 text-[12px] font-semibold">
              8-Channel 5V Relay Board
            </text>

            {RELAY_CHANNELS.map((ch, i) => {
              const y = 128 + i * 38;
              return (
                <g key={`relay-row-${ch.id}`}>
                  <rect
                    x="622"
                    y={y - 12}
                    width="186"
                    height="28"
                    rx="4"
                    fill="#F8FAFC"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text x="630" y={y + 5} className="fill-slate-800 text-[10px] font-mono font-semibold">
                    IN{ch.id}
                  </text>
                  <text x="668" y={y + 5} className="fill-slate-600 text-[10px] font-sans">
                    {ch.label}
                  </text>
                  <text
                    x="802"
                    y={y + 5}
                    textAnchor="end"
                    className="fill-slate-500 text-[9px] font-mono"
                  >
                    COM / NO
                  </text>
                </g>
              );
            })}

            <text x="624" y="466" className="fill-red-600 text-[9px] font-mono font-semibold">
              JD-VCC (5V) · GND · VCC (Logic)
            </text>

            {/* ================= 8 SOLENOID VALVES ================= */}
            <g style={{ opacity: opacityFor('power'), transition: 'opacity 150ms' }}>
              <rect
                x="874"
                y="92"
                width="160"
                height="388"
                rx="8"
                fill="#FFFFFF"
                stroke="#475569"
                strokeWidth="1.5"
              />
              <text x="888" y="112" className="fill-slate-900 text-[12px] font-semibold">
                8x 12V Air Solenoids
              </text>

              {RELAY_CHANNELS.map((ch, i) => {
                const y = 128 + i * 38;
                const wireColor = ch.action === 'inflate' ? '#2563EB' : '#D97706';

                return (
                  <g key={`solenoid-${ch.id}`}>
                    {/* Relay NO to Solenoid (+) */}
                    <line
                      x1="820"
                      y1={y + 2}
                      x2="888"
                      y2={y + 2}
                      stroke={wireColor}
                      strokeWidth="2"
                    />
                    <rect
                      x="888"
                      y={y - 12}
                      width="132"
                      height="28"
                      rx="4"
                      fill="#F8FAFC"
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <text x="896" y={y + 5} className="fill-slate-800 text-[10px] font-mono font-semibold">
                      V{ch.id}
                    </text>
                    <text x="920" y={y + 5} className="fill-slate-700 text-[10px] font-sans">
                      {ch.label}
                    </text>
                  </g>
                );
              })}

              <text x="888" y="454" className="fill-slate-600 text-[9px] font-sans">
                All solenoid (-) leads → Chassis GND
              </text>
              <text x="888" y="468" className="fill-slate-500 text-[9px] font-mono">
                Add 1N4007 flyback diode per coil
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Pinout Reference + Bill of Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pinout Table */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Arduino Nano Pinout Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 pb-3 border-b border-slate-100">
            Exact pin assignments matching the firmware sketch
          </p>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Nano Pin</th>
                  <th className="py-2 pr-3 font-medium">Destination</th>
                  <th className="py-2 font-medium">Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RELAY_CHANNELS.map((ch) => (
                  <tr key={ch.id} className="hover:bg-slate-50">
                    <td className="py-2 pr-3 font-mono font-semibold text-slate-900">
                      {ch.arduinoPin}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-700">
                      Relay IN{ch.id}
                    </td>
                    <td className="py-2 text-slate-700">
                      {ch.wheelLabel} —{' '}
                      <span
                        className={
                          ch.action === 'inflate'
                            ? 'text-blue-600 font-medium'
                            : 'text-amber-600 font-medium'
                        }
                      >
                        {ch.action === 'inflate' ? 'Inflate Valve' : 'Deflate Valve'}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr className="hover:bg-slate-50">
                  <td className="py-2 pr-3 font-mono font-semibold text-emerald-700">
                    D10
                  </td>
                  <td className="py-2 pr-3 font-mono text-slate-700">HC-05 TXD</td>
                  <td className="py-2 text-slate-700">SoftwareSerial RX (Direct)</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="py-2 pr-3 font-mono font-semibold text-blue-600">
                    D11
                  </td>
                  <td className="py-2 pr-3 font-mono text-slate-700">HC-05 RXD</td>
                  <td className="py-2 text-slate-700">
                    SoftwareSerial TX (via 1kΩ / 2kΩ Divider)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bill of Materials & Safety Checklist */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Hardware Bill of Materials
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 pb-3 border-b border-slate-100">
              Recommended automotive-grade isolation &amp; power components
            </p>

            <div className="divide-y divide-slate-100 mt-2">
              {HARDWARE_BOM.map((item) => (
                <div key={item.part} className="py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {item.part}
                    </span>
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      Qty {item.qty} · {item.spec}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{item.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-slate-900">
              Critical Automotive Wiring Notes
            </div>
            <p>
              1. Remove the <span className="font-mono">JD-VCC / VCC</span> jumper on the 8-relay board and supply <span className="font-mono">JD-VCC</span> directly from the 5V buck converter so energizing 4 relays simultaneously never browns out the Arduino Nano.
            </p>
            <p>
              2. Install <span className="font-mono">1N4007</span> flyback diodes across each 12V solenoid coil (cathode stripe to +12V) to eliminate inductive kickback resets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
