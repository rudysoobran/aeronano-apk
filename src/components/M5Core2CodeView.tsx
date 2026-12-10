import { Check, Copy, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROTOCOL_COMMANDS, generateM5Core2Sketch } from '../data/hardwareConfig';
import type { M5Core2SketchConfig } from '../types/suspension';

export function M5Core2CodeView() {
  const [bluetoothName, setBluetoothName] = useState<string>('AeroNano-M5Core2');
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
    a.download = 'aeronano_m5core2_aws.ino';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Firmware Configuration Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              M5Stack Core2 AWS Bluetooth Bridge Sketch
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ESP32 BLE GATT (Nordic UART) + 2.0&quot; Touchscreen Controls · Bridges Bluetooth commands to Arduino Nano via Port C UART
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-950">Copied Sketch</span>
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
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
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
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Bluetooth Device Name
            </label>
            <input
              id="bt-device-name"
              type="text"
              value={bluetoothName}
              onChange={(e) => setBluetoothName(e.target.value)}
              placeholder="AeroNano-M5Core2"
              className="w-full px-3 py-2 text-xs font-mono bg-gray-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Grove UART Port
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                type="button"
                onClick={() => setUartPort('portC')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  uartPort === 'portC'
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                Port C (GPIO13/14)
              </button>
              <button
                type="button"
                onClick={() => setUartPort('portA')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  uartPort === 'portA'
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                Port A (GPIO33/32)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="m5-baud-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Nano UART Link Baud
            </label>
            <select
              id="m5-baud-select"
              value={baudRate}
              onChange={(e) => setBaudRate(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value={9600}>9,600 baud (SoftwareSerial D10/D11)</option>
              <option value={115200}>115,200 baud (Hardware Serial D0/D1)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Code Viewer + Setup & Protocol Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs text-slate-400 font-mono">
            <span>aeronano_m5core2_aws.ino</span>
            <span>M5Stack Core2 AWS · ESP32</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-slate-100 max-h-[580px] overflow-y-auto">
            <code>{sketchCode}</code>
          </pre>
        </div>

        <div className="xl:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Arduino IDE Setup (M5 Core2 AWS)
            </h3>
            <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <li>
                Install the <span className="font-mono text-slate-900">esp32</span> board package and select <span className="font-mono text-slate-900">M5Stack-Core2</span> (or <span className="font-mono text-slate-900">M5Core2</span>).
              </li>
              <li>
                Install <span className="font-mono text-slate-900">M5Unified</span> (and its <span className="font-mono text-slate-900">M5GFX</span> dependency when prompted) from Arduino Library Manager — avoid the legacy <span className="font-mono text-slate-900">M5Core2</span> library which fails on ESP32 Core 3.x with <span className="font-mono text-slate-900">rom/miniz.h</span>.
              </li>
              <li>
                Connect Port C (Blue Grove): <span className="font-mono text-slate-900">White (GPIO14 TX)</span> → Nano <span className="font-mono text-slate-900">D10</span>, and <span className="font-mono text-slate-900">Yellow (GPIO13 RX)</span> ← <span className="font-mono text-slate-900">1kΩ / 2kΩ</span> divider ← Nano <span className="font-mono text-slate-900">D11</span>. The LCD shows <span className="font-mono text-slate-900">NANO UART: OK</span> once verified.
              </li>
            </ol>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900">
              BLE GATT Command Set
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 pb-3 border-b border-slate-100">
              Sent over M5 Core2 BLE &amp; forwarded via UART to Nano
            </p>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-2 font-medium">Char</th>
                    <th className="py-2 pr-2 font-medium">Channels</th>
                    <th className="py-2 font-medium">Operation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PROTOCOL_COMMANDS.map((row) => (
                    <tr key={row.cmd} className="hover:bg-slate-50">
                      <td className="py-2 pr-2 font-mono font-semibold text-emerald-700 whitespace-nowrap">
                        {row.cmd}
                      </td>
                      <td className="py-2 pr-2 font-mono text-slate-700 whitespace-nowrap">
                        {row.target}
                      </td>
                      <td className="py-2 text-slate-600">{row.action}</td>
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
