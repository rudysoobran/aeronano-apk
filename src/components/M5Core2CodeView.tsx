import { Check, Copy, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROTOCOL_COMMANDS, generateM5Core2Sketch } from '../data/hardwareConfig';
import type { M5Core2SketchConfig } from '../types/suspension';

export function M5Core2CodeView() {
  const [bluetoothName, setBluetoothName] = useState<string>('AirNano-M5Core2');
  const [uartPort, setUartPort] = useState<'portC' | 'portA'>('portC');
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [copied, setCopied] = useState<boolean>(false);

  const config: M5Core2SketchConfig = useMemo(
    () => ({
      bluetoothName,
      uartPort,
      baudRate,
    }),
    [bluetoothName, uartPort, baudRate]
  );

  const sketchCode = useMemo(() => generateM5Core2Sketch(config), [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sketchCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard fallback not required
    }
  };

  const handleDownload = () => {
    const blob = new Blob([sketchCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'airnano_m5core2_aws.ino';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Firmware Configuration Bar */}
      <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              M5Stack Core2 AWS Bluetooth Bridge Sketch
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ESP32 BLE GATT (Nordic UART) · Blue onboard LED when connected · Front (Green) &amp; Rear (Light Brown) touch buttons
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .ino</span>
            </button>
          </div>
        </div>

        {/* Firmware Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div>
            <label
              htmlFor="bt-device-name"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Bluetooth Device Name
            </label>
            <input
              id="bt-device-name"
              type="text"
              value={bluetoothName}
              onChange={(e) => setBluetoothName(e.target.value)}
              placeholder="AirNano-M5Core2"
              className="w-full min-h-[44px] px-3 py-2 text-xs font-mono bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Grove UART Port
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B1017] border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => setUartPort('portC')}
                className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  uartPort === 'portC'
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Port C (13/14)
              </button>
              <button
                type="button"
                onClick={() => setUartPort('portA')}
                className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  uartPort === 'portA'
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Port A (33/32)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="m5-baud-select"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Arduino Uno UART Baud
            </label>
            <select
              id="m5-baud-select"
              value={baudRate}
              onChange={(e) => setBaudRate(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-medium bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value={9600}>9,600 baud (SoftwareSerial D10/D11)</option>
              <option value={115200}>115,200 baud (Hardware Serial D0/D1)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Code Viewer + Setup & Protocol Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6">
        <div className="xl:col-span-8 bg-[#070A0E] border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-slate-400 font-mono">
            <span>airnano_m5core2_aws.ino</span>
            <span>M5Stack Core2 AWS · ESP32</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-slate-200 max-h-[420px] sm:max-h-[580px] overflow-y-auto">
            <code>{sketchCode}</code>
          </pre>
        </div>

        <div className="xl:col-span-4 space-y-4 sm:space-y-5">
          <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-100">
              Arduino IDE Setup (M5 Core2 AWS)
            </h3>
            <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <li>
                Install the <span className="font-mono text-slate-100">esp32</span> board package and select <span className="font-mono text-slate-100">M5Stack-Core2</span> (or <span className="font-mono text-slate-100">M5Core2</span>).
              </li>
              <li>
                Install <span className="font-mono text-slate-100">M5Unified</span> (and its <span className="font-mono text-slate-100">M5GFX</span> dependency when prompted) from Arduino Library Manager — avoid the legacy <span className="font-mono text-slate-100">M5Core2</span> library which fails on ESP32 Core 3.x with <span className="font-mono text-slate-100">rom/miniz.h</span>.
              </li>
              <li>
                Connect Port C (Blue Grove): <span className="font-mono text-slate-100">White (GPIO14 TX)</span> → Uno <span className="font-mono text-slate-100">D10</span>, and <span className="font-mono text-slate-100">Yellow (GPIO13 RX)</span> ← <span className="font-mono text-slate-100">1kΩ / 2kΩ</span> divider ← Uno <span className="font-mono text-slate-100">D11</span>. Onboard LED turns solid <strong>blue</strong> when the app connects over Bluetooth.
              </li>
              <li>
                <strong>Voice Commands from M5 Core2:</strong> Tap capacitive <span className="font-mono text-slate-100">BtnA</span> (left dot) to start voice recognition on the connected phone app, or tap <span className="font-mono text-slate-100">BtnC</span> (right dot) to toggle hands-free <span className="font-mono text-slate-100">M5.Mic</span> speech wake. The onboard speaker plays ascending/descending confirmation tones for raise and lower commands.
              </li>
            </ol>
          </div>

          <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-slate-100">
              BLE GATT Command Set
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 pb-3 border-b border-white/10">
              Sent over M5 Core2 BLE &amp; forwarded via UART to Arduino Uno
            </p>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-2 pr-2 font-medium">Char</th>
                    <th className="py-2 pr-2 font-medium">Channels</th>
                    <th className="py-2 font-medium">Operation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {PROTOCOL_COMMANDS.map((row) => (
                    <tr key={row.cmd}>
                      <td className="py-2 pr-2 font-mono font-semibold text-emerald-400 whitespace-nowrap">
                        {row.cmd}
                      </td>
                      <td className="py-2 pr-2 font-mono text-slate-200 whitespace-nowrap">
                        {row.target}
                      </td>
                      <td className="py-2 text-slate-400">{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
