import { Check, Copy, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROTOCOL_COMMANDS, generateArduinoSketch } from '../data/hardwareConfig';
import type { SketchConfig } from '../types/suspension';

interface ArduinoCodeViewProps {
  activeLowLogic: boolean;
  onChangeActiveLow: (activeLow: boolean) => void;
}

export function ArduinoCodeView({
  activeLowLogic,
  onChangeActiveLow,
}: ArduinoCodeViewProps) {
  const [useSoftwareSerial, setUseSoftwareSerial] = useState<boolean>(true);
  const [watchdogMs, setWatchdogMs] = useState<number>(6000);
  const [copied, setCopied] = useState<boolean>(false);

  const config: SketchConfig = useMemo(
    () => ({
      activeLow: activeLowLogic,
      useSoftwareSerial,
      rxPin: 10,
      txPin: 11,
      baudRate: useSoftwareSerial ? 9600 : 115200,
      watchdogMs,
    }),
    [activeLowLogic, useSoftwareSerial, watchdogMs]
  );

  const sketchCode = useMemo(() => generateArduinoSketch(config), [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sketchCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback not required
    }
  };

  const handleDownload = () => {
    const blob = new Blob([sketchCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aeronano_nano_8ch.ino';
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
              Arduino Nano 8-Relay Manifold Sketch
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ready for Arduino IDE · Built-in corner interlock &amp; fail-safe watchdog · Receives UART commands from M5Stack Core2 AWS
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
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Relay Trigger Polarity
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeActiveLow(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeLowLogic
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                Active LOW
              </button>
              <button
                type="button"
                onClick={() => onChangeActiveLow(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  !activeLowLogic
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                Active HIGH
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              M5 Core2 UART Port
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                type="button"
                onClick={() => setUseSoftwareSerial(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  useSoftwareSerial
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                D10 / D11 (9600)
              </button>
              <button
                type="button"
                onClick={() => setUseSoftwareSerial(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  !useSoftwareSerial
                    ? 'bg-emerald-100 border border-emerald-300 text-emerald-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50'
                }`}
              >
                D0 / D1 (115200)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="watchdog-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Valve Auto-Shutoff Watchdog
            </label>
            <select
              id="watchdog-select"
              value={watchdogMs}
              onChange={(e) => setWatchdogMs(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value={3000}>3,000 ms (3s Safe Hold)</option>
              <option value={6000}>6,000 ms (6s Standard)</option>
              <option value={10000}>10,000 ms (10s Extended)</option>
              <option value={0}>Disabled (Bench Testing Only)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Code Viewer + Protocol Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs text-slate-400 font-mono">
            <span>aeronano_nano_8ch.ino</span>
            <span>Arduino Nano · ATmega328P</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-slate-100 max-h-[580px] overflow-y-auto">
            <code>{sketchCode}</code>
          </pre>
        </div>

        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 h-fit">
          <h3 className="text-sm font-semibold text-slate-900">
            UART / Bluetooth Command Set
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 pb-3 border-b border-slate-100">
            Single-byte ASCII characters from M5 Core2 AWS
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
  );
}
