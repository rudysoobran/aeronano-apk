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
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Layer Filter */}
      <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Complete Electrical Wiring Schematic
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Arduino Uno R3 · M5Stack Core2 AWS (Port C UART + 5V-to-3.3V divider) · 4-Channel Relay Board · 12V 4-Valve Block
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-[#0B1017] border border-white/10 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="Highlight schematic circuit layer"
          >
            {(
              [
                { id: 'all', label: 'All Circuits' },
                { id: 'bluetooth', label: 'Core2 UART' },
                { id: 'relays', label: 'Relays D2–D5' },
                { id: 'power', label: '12V & Valves' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={layer === tab.id}
                onClick={() => setLayer(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  layer === tab.id
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Precision SVG Schematic on High-Contrast Drafting Canvas */}
        <div className="pt-4 overflow-x-auto">
          <div className="rounded-xl bg-white p-2 min-w-[820px]">
            <svg
              viewBox="0 0 1060 560"
              className="w-full h-auto"
              role="img"
              aria-label="Wiring schematic connecting 12V vehicle power, buck converter, Arduino Uno R3, M5Stack Core2 AWS Port C UART with resistor divider, 4-channel relay board, and 4 airlift solenoid valves"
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
                  Powers Core2, Uno &amp; Relays
                </text>

                <path
                  d="M 203 72 L 240 72 L 240 223 L 203 223"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.5"
                />
                <path
                  d="M 240 72 L 240 24 L 800 24 L 800 100"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.5"
                />
                <text x="480" y="18" className="fill-red-600 text-[10px] font-mono font-semibold">
                  +12V FUSED SUPPLY RAIL (16 AWG) → RELAY COM TERMINALS
                </text>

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

                <path
                  d="M 260 446 L 260 515 L 612 515 L 612 440"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />
                <text x="360" y="508" className="fill-red-600 text-[9px] font-mono">
                  JD-VCC (5V Relay Coils — Remove VCC/JD-VCC Jumper)
                </text>

                <path
                  d="M 203 110 L 222 110 L 222 260 L 203 260"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <path
                  d="M 222 260 L 222 536 L 642 536 L 642 440"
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
                <text x="345" y="550" className="fill-slate-700 text-[9px] font-mono">
                  COMMON GROUND (GND) — Shared across 12V Battery, Buck, M5 Core2 AWS, Uno &amp; Relay Board
                </text>
              </g>

              {/* ================= M5STACK CORE2 AWS BLUETOOTH INTERFACE ================= */}
              <g style={{ opacity: opacityFor('bluetooth'), transition: 'opacity 150ms' }}>
                <rect
                  x="306"
                  y="42"
                  width="208"
                  height="142"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="1.75"
                />
                <text x="320" y="64" className="fill-slate-900 text-[12px] font-semibold">
                  M5Stack Core2 AWS
                </text>
                <text x="320" y="80" className="fill-emerald-700 text-[10px] font-mono">
                  ESP32 BLE UART · Port C Grove
                </text>

                <text x="320" y="104" className="fill-slate-700 text-[10px] font-mono">
                  Port C Pin 2: 5V (Red)
                </text>
                <text x="320" y="122" className="fill-slate-700 text-[10px] font-mono">
                  Port C Pin 1: GND (Blk)
                </text>
                <text x="320" y="142" className="fill-slate-700 text-[10px] font-mono">
                  GPIO14 TXD (Wht, 3.3V)
                </text>
                <text x="320" y="162" className="fill-slate-700 text-[10px] font-mono">
                  GPIO13 RXD (Yel, 3.3V!)
                </text>

                <path
                  d="M 306 100 L 278 100 L 278 446 L 310 446"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="1.75"
                />
                <path
                  d="M 306 118 L 290 118 L 290 468 L 310 468"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.75"
                />

                <path
                  d="M 514 138 L 542 138 L 542 406 L 510 406"
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="2"
                />
                <text x="548" y="268" className="fill-emerald-700 text-[9px] font-mono">
                  GPIO14 TX → D10 (RX)
                </text>

                <path
                  d="M 510 426 L 566 426 L 566 196"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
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
                <path
                  d="M 552 158 L 514 158"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <path
                  d="M 534 158 L 534 198"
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

              {/* ================= ARDUINO UNO R3 ================= */}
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
                Arduino Uno R3
              </text>
              <text x="326" y="259" className="fill-slate-500 text-[10px] font-mono">
                ATmega328P · 5V Logic
              </text>

              <text x="324" y="450" className="fill-red-600 text-[10px] font-mono font-semibold">
                5V
              </text>
              <text x="324" y="472" className="fill-slate-900 text-[10px] font-mono font-semibold">
                GND
              </text>

              {RELAY_CHANNELS.map((ch, i) => {
                const y = 294 + i * 24;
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

              {/* ================= RELAY SIGNAL BUS D2-D5 ================= */}
              <g style={{ opacity: opacityFor('relays'), transition: 'opacity 150ms' }}>
                {RELAY_CHANNELS.map((ch, i) => {
                  const y = 290 + i * 24;
                  const relayY = 160 + i * 64;
                  const elbowX = 594 - i * 8;
                  const wireColor = ch.action === 'inflate' ? '#059669' : '#D97706';

                  return (
                    <g key={`wire-${ch.id}`}>
                      <path
                        d={`M 510 ${y} L ${elbowX} ${y} L ${elbowX} ${relayY} L 610 ${relayY}`}
                        fill="none"
                        stroke={wireColor}
                        strokeWidth="2"
                      />
                      <circle cx="510" cy={y} r="3" fill={wireColor} />
                      <circle cx="610" cy={relayY} r="3" fill={wireColor} />
                    </g>
                  );
                })}
              </g>

              {/* ================= 4-CHANNEL RELAY BOARD ================= */}
              <rect
                x="610"
                y="100"
                width="210"
                height="340"
                rx="8"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.75"
              />
              <text x="624" y="122" className="fill-slate-900 text-[12px] font-semibold">
                4-Channel 5V Relay Board
              </text>

              {RELAY_CHANNELS.map((ch, i) => {
                const y = 160 + i * 64;
                return (
                  <g key={`relay-row-${ch.id}`}>
                    <rect
                      x="622"
                      y={y - 18}
                      width="186"
                      height="40"
                      rx="5"
                      fill="#F8FAFC"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text x="632" y={y + 6} className="fill-slate-800 text-[11px] font-mono font-semibold">
                      IN{ch.id}
                    </text>
                    <text x="670" y={y + 6} className="fill-slate-700 text-[11px] font-sans">
                      {ch.label}
                    </text>
                    <text
                      x="800"
                      y={y + 6}
                      textAnchor="end"
                      className="fill-slate-500 text-[9px] font-mono"
                    >
                      COM / NO
                    </text>
                  </g>
                );
              })}

              <text x="624" y="424" className="fill-red-600 text-[9px] font-mono font-semibold">
                JD-VCC (5V) · GND · VCC (Logic)
              </text>

              {/* ================= 4 SOLENOID VALVES ================= */}
              <g style={{ opacity: opacityFor('power'), transition: 'opacity 150ms' }}>
                <rect
                  x="874"
                  y="100"
                  width="160"
                  height="340"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text x="888" y="122" className="fill-slate-900 text-[12px] font-semibold">
                  4x 12V Air Solenoids
                </text>

                {RELAY_CHANNELS.map((ch, i) => {
                  const y = 160 + i * 64;
                  const wireColor = ch.action === 'inflate' ? '#059669' : '#D97706';

                  return (
                    <g key={`solenoid-${ch.id}`}>
                      <line
                        x1="820"
                        y1={y + 2}
                        x2="888"
                        y2={y + 2}
                        stroke={wireColor}
                        strokeWidth="2.25"
                      />
                      <rect
                        x="888"
                        y={y - 18}
                        width="132"
                        height="40"
                        rx="5"
                        fill="#F8FAFC"
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                      <text x="896" y={y + 6} className="fill-slate-800 text-[11px] font-mono font-semibold">
                        V{ch.id}
                      </text>
                      <text x="920" y={y + 6} className="fill-slate-700 text-[10px] font-sans">
                        {ch.label}
                      </text>
                    </g>
                  );
                })}

                <text x="888" y="410" className="fill-slate-600 text-[9px] font-sans">
                  All solenoid (-) leads → Chassis GND
                </text>
                <text x="888" y="425" className="fill-slate-500 text-[9px] font-mono">
                  Add 1N4007 flyback diode per coil
                </text>
              </g>
            </svg>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 sm:hidden">
            Swipe sideways to inspect full schematic
          </p>
        </div>
      </div>

      {/* Pinout Reference + Bill of Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-6 bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-100">
            Arduino Uno &amp; M5 Core2 AWS Pinout Matrix
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 pb-3 border-b border-white/10">
            Exact 4-channel pin assignments matching both firmware sketches
          </p>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Uno Pin</th>
                  <th className="py-2 pr-3 font-medium">Destination</th>
                  <th className="py-2 font-medium">Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {RELAY_CHANNELS.map((ch) => (
                  <tr key={ch.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-slate-100">
                      {ch.arduinoPin}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-300">
                      Relay IN{ch.id}
                    </td>
                    <td className="py-2.5 text-slate-300">
                      {ch.axleLabel} —{' '}
                      <span
                        className={
                          ch.action === 'inflate'
                            ? 'text-emerald-400 font-medium'
                            : 'text-amber-400 font-medium'
                        }
                      >
                        {ch.action === 'inflate' ? 'Inflate Valve' : 'Deflate Valve'}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-emerald-400">
                    D10
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-300">
                    Core2 GPIO14 (Port C)
                  </td>
                  <td className="py-2.5 text-slate-300">
                    Uno SoftwareSerial RX ← M5Core2 TXD (Direct 3.3V)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-blue-400">
                    D11
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-300">
                    Core2 GPIO13 (Port C)
                  </td>
                  <td className="py-2.5 text-slate-300">
                    Uno SoftwareSerial TX → 1kΩ / 2kΩ Divider → M5Core2 RXD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Hardware Bill of Materials
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 pb-3 border-b border-white/10">
              Recommended automotive-grade isolation &amp; power components
            </p>

            <div className="divide-y divide-white/5 mt-2">
              {HARDWARE_BOM.map((item) => (
                <div key={item.part} className="py-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {item.part}
                    </span>
                    <span className="text-xs font-mono text-slate-400 shrink-0">
                      Qty {item.qty} · {item.spec}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{item.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0B1017] border border-white/10 rounded-xl p-3.5 text-xs text-slate-300 space-y-1.5">
            <div className="font-semibold text-slate-100">
              Critical Automotive Wiring Notes
            </div>
            <p>
              1. Protect M5Stack Core2 AWS <span className="font-mono text-slate-100">GPIO13</span> (3.3V ESP32 input) using the <span className="font-mono text-slate-100">1kΩ / 2kΩ</span> divider on Arduino Uno <span className="font-mono text-slate-100">D11 TX</span>, and keep a shared ground between the Uno and Core2 Port C.
            </p>
            <p>
              2. Remove the <span className="font-mono text-slate-100">JD-VCC / VCC</span> jumper on the 4-relay board and feed <span className="font-mono text-slate-100">JD-VCC</span> directly from the 5V buck converter, plus install <span className="font-mono text-slate-100">1N4007</span> flyback diodes across each 12V solenoid coil.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
