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
    a.download = 'airnano_uno_4ch.ino';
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
              Arduino Uno + ULN2003 4-Relay Sketch
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Drives 4× 5V relays via ULN2003 (IN1–IN4 / OUT1–OUT4) · Built-in axle interlock &amp; watchdog · Port C UART from M5 Core2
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
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Relay Trigger Polarity
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B1017] border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => onChangeActiveLow(false)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  !activeLowLogic
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Active HIGH (ULN2003)
              </button>
              <button
                type="button"
                onClick={() => onChangeActiveLow(true)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeLowLogic
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Active LOW
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              M5 Core2 UART Port
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B1017] border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => setUseSoftwareSerial(true)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  useSoftwareSerial
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                D10 / D11 (9600)
              </button>
              <button
                type="button"
                onClick={() => setUseSoftwareSerial(false)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  !useSoftwareSerial
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                D0 / D1 (115200)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="watchdog-select"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Valve Auto-Shutoff Watchdog
            </label>
            <select
              id="watchdog-select"
              value={watchdogMs}
              onChange={(e) => setWatchdogMs(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-medium bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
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
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6">
        <div className="xl:col-span-8 bg-[#070A0E] border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-slate-400 font-mono">
            <span>airnano_uno_4ch.ino</span>
            <span>Arduino Uno · ATmega328P</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-slate-200 max-h-[420px] sm:max-h-[580px] overflow-y-auto">
            <code>{sketchCode}</code>
          </pre>
        </div>

        <div className="xl:col-span-4 bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 h-fit">
          <h3 className="text-sm font-semibold text-slate-100">
            UART / Bluetooth Command Set
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 pb-3 border-b border-white/10">
            Single-byte ASCII characters from M5 Core2 AWS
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
  );
}
