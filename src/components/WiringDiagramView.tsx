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
              Arduino Uno R3 · M5Stack Core2 AWS (Port C UART + 5V-to-3.3V divider) · ULN2003 Stepper Driver · 4× 5V Relays · 12V 4-Valve Block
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
                { id: 'relays', label: 'ULN2003 & Relays' },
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
          <div className="rounded-xl bg-white p-2 min-w-[900px]">
            <svg
              viewBox="0 0 1190 560"
              className="w-full h-auto"
              role="img"
              aria-label="Wiring schematic connecting 12V vehicle power, buck converter, Arduino Uno R3, M5Stack Core2 AWS Port C UART, ULN2003 stepper driver module, 4x 5V relays, and 4 airlift solenoid valves"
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

              <rect width="1190" height="560" rx="8" fill="#FFFFFF" />
              <rect width="1190" height="560" rx="8" fill="url(#schematic-grid)" />

              {/* ================= POWER SECTION ================= */}
              <g style={{ opacity: opacityFor('power'), transition: 'opacity 150ms' }}>
                <rect
                  x="24"
                  y="36"
                  width="172"
                  height="96"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <text x="38" y="58" className="fill-slate-900 text-[12px] font-semibold">
                  12V Automotive Power
                </text>
                <text x="38" y="76" className="fill-slate-500 text-[10px] font-mono">
                  +12V IGN Switched
                </text>
                <text x="38" y="94" className="fill-red-600 text-[10px] font-mono font-semibold">
                  15A Inline Fuse
                </text>
                <text x="38" y="114" className="fill-slate-600 text-[10px] font-mono">
                  Chassis GND (-)
                </text>

                <rect
                  x="24"
                  y="185"
                  width="172"
                  height="108"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text x="38" y="207" className="fill-slate-900 text-[12px] font-semibold">
                  12V → 5V Buck (3A)
                </text>
                <text x="38" y="227" className="fill-slate-500 text-[10px] font-mono">
                  IN+ : 12V Fused
                </text>
                <text x="38" y="245" className="fill-slate-500 text-[10px] font-mono">
                  OUT+: Regulated 5.0V
                </text>
                <text x="38" y="263" className="fill-slate-500 text-[10px] font-mono">
                  GND : Common Ground
                </text>
                <text x="38" y="281" className="fill-emerald-700 text-[9px] font-sans">
                  Powers Core2, Uno, ULN2003 &amp; Coils
                </text>

                {/* +12V Fused Rail to Buck & Relay COM Contacts */}
                <path
                  d="M 196 72 L 228 72 L 228 223 L 196 223"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.5"
                />
                <path
                  d="M 228 72 L 228 24 L 872 24 L 872 100"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.5"
                />
                <text x="480" y="18" className="fill-red-600 text-[10px] font-mono font-semibold">
                  +12V FUSED SUPPLY RAIL (16 AWG) → 4x RELAY COM TERMINALS
                </text>

                {/* +5V Regulated Rail -> Uno 5V, ULN2003 +5V/COM, and 4x Relay Coil (+) */}
                <path
                  d="M 196 242 L 244 242 L 244 446 L 284 446"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />
                <text x="249" y="438" className="fill-red-600 text-[9px] font-mono">
                  5V Reg
                </text>

                <path
                  d="M 244 446 L 244 514 L 800 514 L 800 440"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />
                <path
                  d="M 604 514 L 604 440"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />
                <text x="330" y="507" className="fill-red-600 text-[9px] font-mono">
                  +5V RAIL → ULN2003 (+5V / COM Clamp) &amp; ALL 4 RELAY COIL (+) TERMINALS
                </text>

                {/* Common Ground Rail */}
                <path
                  d="M 196 110 L 212 110 L 212 260 L 196 260"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <path
                  d="M 212 260 L 212 536 L 644 536 L 644 440"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <path
                  d="M 212 468 L 284 468"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text x="295" y="550" className="fill-slate-700 text-[9px] font-mono">
                  COMMON GROUND (GND) — Shared across 12V Battery, Buck, M5 Core2 AWS, Uno &amp; ULN2003 (-)
                </text>
              </g>

              {/* ================= M5STACK CORE2 AWS BLUETOOTH INTERFACE ================= */}
              <g style={{ opacity: opacityFor('bluetooth'), transition: 'opacity 150ms' }}>
                <rect
                  x="280"
                  y="42"
                  width="200"
                  height="142"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="1.75"
                />
                <text x="294" y="64" className="fill-slate-900 text-[12px] font-semibold">
                  M5Stack Core2 AWS
                </text>
                <text x="294" y="80" className="fill-emerald-700 text-[10px] font-mono">
                  ESP32 BLE UART · Port C Grove
                </text>

                <text x="294" y="104" className="fill-slate-700 text-[10px] font-mono">
                  Port C Pin 2: 5V (Red)
                </text>
                <text x="294" y="122" className="fill-slate-700 text-[10px] font-mono">
                  Port C Pin 1: GND (Blk)
                </text>
                <text x="294" y="142" className="fill-slate-700 text-[10px] font-mono">
                  GPIO14 TXD (Wht, 3.3V)
                </text>
                <text x="294" y="162" className="fill-slate-700 text-[10px] font-mono">
                  GPIO13 RXD (Yel, 3.3V!)
                </text>

                <path
                  d="M 280 100 L 256 100 L 256 446 L 284 446"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="1.75"
                />
                <path
                  d="M 280 118 L 266 118 L 266 468 L 284 468"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.75"
                />

                {/* Core2 TX GPIO14 -> Uno D10 RX */}
                <path
                  d="M 480 138 L 502 138 L 502 406 L 476 406"
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="2"
                />
                <text x="488" y="216" className="fill-emerald-700 text-[9px] font-mono">
                  TX→D10
                </text>

                {/* Uno D11 TX -> 1k/2k Divider -> Core2 RX GPIO13 */}
                <path
                  d="M 476 426 L 526 426 L 526 196"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <rect
                  x="512"
                  y="162"
                  width="28"
                  height="34"
                  rx="4"
                  fill="#EFF6FF"
                  stroke="#2563EB"
                  strokeWidth="1.25"
                />
                <text x="526" y="182" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono font-semibold">
                  1kΩ
                </text>
                <path
                  d="M 512 158 L 480 158"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <path
                  d="M 496 158 L 496 198"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <rect
                  x="484"
                  y="198"
                  width="26"
                  height="30"
                  rx="4"
                  fill="#F8FAFC"
                  stroke="#475569"
                  strokeWidth="1.25"
                />
                <text x="497" y="216" textAnchor="middle" className="fill-slate-700 text-[8px] font-mono font-semibold">
                  2kΩ
                </text>
                <path
                  d="M 496 228 L 496 242 L 482 242"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <text x="478" y="253" textAnchor="middle" className="fill-slate-700 text-[8px] font-mono">
                  GND
                </text>
                <text x="530" y="152" className="fill-blue-700 text-[8px] font-sans font-medium">
                  5V→3.3V
                </text>
              </g>

              {/* ================= ARDUINO UNO R3 ================= */}
              <rect
                x="284"
                y="220"
                width="192"
                height="270"
                rx="8"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.75"
              />
              <text x="298" y="244" className="fill-slate-900 text-[13px] font-semibold">
                Arduino Uno R3
              </text>
              <text x="298" y="259" className="fill-slate-500 text-[10px] font-mono">
                ATmega328P · 5V Logic
              </text>

              <text x="298" y="450" className="fill-red-600 text-[10px] font-mono font-semibold">
                5V
              </text>
              <text x="298" y="472" className="fill-slate-900 text-[10px] font-mono font-semibold">
                GND
              </text>

              {RELAY_CHANNELS.map((ch, i) => {
                const y = 294 + i * 24;
                return (
                  <g key={ch.id}>
                    <text
                      x="464"
                      y={y}
                      textAnchor="end"
                      className="fill-slate-800 text-[10px] font-mono font-medium"
                    >
                      {ch.arduinoPin}
                    </text>
                  </g>
                );
              })}
              <text x="464" y="410" textAnchor="end" className="fill-emerald-700 text-[10px] font-mono font-semibold">
                D10 (RX)
              </text>
              <text x="464" y="430" textAnchor="end" className="fill-blue-600 text-[10px] font-mono font-semibold">
                D11 (TX)
              </text>

              {/* ================= D2-D5 -> ULN2003 IN1-IN4 ================= */}
              <g style={{ opacity: opacityFor('relays'), transition: 'opacity 150ms' }}>
                {RELAY_CHANNELS.map((ch, i) => {
                  const y = 290 + i * 24;
                  const ulnY = 160 + i * 64;
                  const elbowX = 550 - i * 4;
                  const wireColor = ch.action === 'inflate' ? '#059669' : '#D97706';

                  return (
                    <g key={`wire-in-${ch.id}`}>
                      <path
                        d={`M 476 ${y} L ${elbowX} ${y} L ${elbowX} ${ulnY} L 564 ${ulnY}`}
                        fill="none"
                        stroke={wireColor}
                        strokeWidth="2"
                      />
                      <circle cx="476" cy={y} r="3" fill={wireColor} />
                      <circle cx="564" cy={ulnY} r="3" fill={wireColor} />
                    </g>
                  );
                })}

                {/* ================= ULN2003 STEPPER DRIVER MODULE ================= */}
                <rect
                  x="564"
                  y="100"
                  width="160"
                  height="340"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#0284C7"
                  strokeWidth="1.75"
                />
                <text x="576" y="120" className="fill-slate-900 text-[12px] font-semibold">
                  ULN2003 Driver
                </text>
                <text x="576" y="134" className="fill-sky-700 text-[9px] font-mono">
                  Darlington Sink (Active HIGH)
                </text>

                {RELAY_CHANNELS.map((ch, i) => {
                  const y = 160 + i * 64;
                  const wireColor = ch.action === 'inflate' ? '#059669' : '#D97706';
                  return (
                    <g key={`uln-row-${ch.id}`}>
                      <rect
                        x="574"
                        y={y - 18}
                        width="140"
                        height="38"
                        rx="5"
                        fill="#F0F9FF"
                        stroke="#BAE6FD"
                        strokeWidth="1"
                      />
                      <text x="582" y={y + 5} className="fill-slate-800 text-[10px] font-mono font-semibold">
                        IN{ch.id}
                      </text>
                      <circle cx="634" cy={y + 1} r="4" fill={wireColor} opacity="0.28" stroke={wireColor} strokeWidth="1.2" />
                      <text x="644" y={y + 4} className="fill-slate-500 text-[8px] font-mono">
                        LED {String.fromCharCode(64 + ch.id)}
                      </text>
                      <text
                        x="706"
                        y={y + 5}
                        textAnchor="end"
                        className="fill-sky-800 text-[10px] font-mono font-semibold"
                      >
                        OUT{ch.id}
                      </text>

                      {/* ULN2003 OUT1-OUT4 -> 5V Relay Coil (-) */}
                      <line
                        x1="724"
                        y1={y}
                        x2="774"
                        y2={y}
                        stroke={wireColor}
                        strokeWidth="2.25"
                      />
                      <circle cx="724" cy={y} r="3" fill={wireColor} />
                      <circle cx="774" cy={y} r="3" fill={wireColor} />
                    </g>
                  );
                })}

                <text x="576" y="410" className="fill-red-600 text-[9px] font-mono font-semibold">
                  +5V / COM (Jumper ON)
                </text>
                <text x="576" y="426" className="fill-slate-800 text-[9px] font-mono font-semibold">
                  - GND (Common Ground)
                </text>
              </g>

              {/* ================= 4x 5V RELAYS ================= */}
              <rect
                x="774"
                y="100"
                width="194"
                height="340"
                rx="8"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.75"
              />
              <text x="786" y="122" className="fill-slate-900 text-[12px] font-semibold">
                4× 5V Relays (10A–30A)
              </text>

              {RELAY_CHANNELS.map((ch, i) => {
                const y = 160 + i * 64;
                return (
                  <g key={`relay-row-${ch.id}`}>
                    <rect
                      x="784"
                      y={y - 18}
                      width="174"
                      height="40"
                      rx="5"
                      fill="#F8FAFC"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text x="792" y={y + 6} className="fill-slate-800 text-[10px] font-mono font-semibold">
                      R{ch.id} Coil-
                    </text>
                    <text x="844" y={y + 6} className="fill-slate-700 text-[10px] font-sans">
                      {ch.label}
                    </text>
                    <text
                      x="952"
                      y={y + 6}
                      textAnchor="end"
                      className="fill-slate-500 text-[8px] font-mono"
                    >
                      NO
                    </text>
                  </g>
                );
              })}

              <text x="786" y="424" className="fill-red-600 text-[9px] font-mono font-semibold">
                All 4x Coil(+) → +5V (ULN2003 COM)
              </text>

              {/* ================= 4 SOLENOID VALVES ================= */}
              <g style={{ opacity: opacityFor('power'), transition: 'opacity 150ms' }}>
                <rect
                  x="1016"
                  y="100"
                  width="150"
                  height="340"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text x="1028" y="122" className="fill-slate-900 text-[12px] font-semibold">
                  4× 12V Air Solenoids
                </text>

                {RELAY_CHANNELS.map((ch, i) => {
                  const y = 160 + i * 64;
                  const wireColor = ch.action === 'inflate' ? '#059669' : '#D97706';

                  return (
                    <g key={`solenoid-${ch.id}`}>
                      <line
                        x1="968"
                        y1={y + 2}
                        x2="1028"
                        y2={y + 2}
                        stroke={wireColor}
                        strokeWidth="2.25"
                      />
                      <rect
                        x="1028"
                        y={y - 18}
                        width="126"
                        height="40"
                        rx="5"
                        fill="#F8FAFC"
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                      <text x="1036" y={y + 6} className="fill-slate-800 text-[10px] font-mono font-semibold">
                        V{ch.id}
                      </text>
                      <text x="1058" y={y + 6} className="fill-slate-700 text-[10px] font-sans">
                        {ch.label}
                      </text>
                    </g>
                  );
                })}

                <text x="1028" y="410" className="fill-slate-600 text-[9px] font-sans">
                  All solenoid (-) leads → Chassis GND
                </text>
                <text x="1028" y="425" className="fill-slate-500 text-[9px] font-mono">
                  1N4007 flyback diode per 12V coil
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
            Arduino Uno, ULN2003 &amp; M5 Core2 Pinout Matrix
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 pb-3 border-b border-white/10">
            4-channel ULN2003 Darlington relay driver &amp; Port C UART assignments
          </p>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 pr-3 font-medium">Uno Pin</th>
                  <th className="py-2 pr-3 font-medium">ULN2003 → Relay</th>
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
                      IN{ch.id} → OUT{ch.id} → R{ch.id} Coil-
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
              ULN2003 driver stage, 5V relays &amp; automotive power protection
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
              Critical ULN2003 &amp; Automotive Wiring Notes
            </div>
            <p>
              1. Wire all 4 × 5V relay <span className="font-mono text-slate-100">Coil (+)</span> pins to the 5V Buck output and connect ULN2003 <span className="font-mono text-slate-100">+5V / COM</span> (jumper installed) to that same 5V rail so the ULN2003 internal flyback diodes clamp coil kickback; wire each relay <span className="font-mono text-slate-100">Coil (-)</span> to ULN2003 <span className="font-mono text-slate-100">OUT1–OUT4</span>.
            </p>
            <p>
              2. Keep <span className="font-mono text-slate-100">Active HIGH</span> enabled in the Arduino Uno sketch (<span className="font-mono text-slate-100">HIGH</span> on <span className="font-mono text-slate-100">D2–D5</span> sinks <span className="font-mono text-slate-100">OUT1–OUT4</span> to GND), protect M5 Core2 <span className="font-mono text-slate-100">GPIO13</span> with the <span className="font-mono text-slate-100">1kΩ / 2kΩ</span> divider, and place <span className="font-mono text-slate-100">1N4007</span> diodes across the 12V solenoid coils.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
