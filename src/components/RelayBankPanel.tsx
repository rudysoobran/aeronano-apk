import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { RELAY_CHANNELS } from '../data/hardwareConfig';
import type { BluetoothLogEntry, RelayIndex } from '../types/suspension';

interface RelayBankPanelProps {
  relays: Record<RelayIndex, boolean>;
  activeLowLogic: boolean;
  onToggleRelay: (id: RelayIndex, active: boolean) => void;
  bluetoothLogs: BluetoothLogEntry[];
  onClearLogs: () => void;
}

export function RelayBankPanel({
  relays,
  activeLowLogic,
  onToggleRelay,
  bluetoothLogs,
  onClearLogs,
}: RelayBankPanelProps) {
  const [showLog, setShowLog] = useState(false);

  return (
    <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h3 className="text-xs font-semibold text-slate-100">
            4-Channel Relay Bank
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            D2–D5 → ULN2003 · {activeLowLogic ? 'ACTIVE_LOW' : 'ACTIVE_HIGH'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLog((v) => !v)}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-[#0B1017] text-xs font-medium text-slate-200 hover:bg-slate-800/80 transition-colors whitespace-nowrap"
        >
          <span>Monitor ({bluetoothLogs.length})</span>
          {showLog ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Single-Row 4-Channel Relay Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3">
        {RELAY_CHANNELS.map((ch) => {
          const isOn = relays[ch.id];
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onToggleRelay(ch.id, !isOn)}
              aria-pressed={isOn}
              className={`min-h-[54px] px-3 py-2.5 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                isOn
                  ? ch.action === 'inflate'
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-[#0B1017] border-white/10 text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-mono font-semibold">
                  CH{ch.id}
                </span>
                <span className="text-[10px] font-mono opacity-75">
                  {ch.arduinoPin}
                </span>
              </div>
              <div className="text-xs font-semibold mt-0.5 truncate">
                {ch.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable M5 Core2 Bluetooth Command Log */}
      {showLog && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-slate-300">
              M5 Core2 AWS · BLE GATT Command Stream
            </span>
            <button
              type="button"
              onClick={onClearLogs}
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#0B1017] border border-white/10 text-slate-200 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>
          <div className="max-h-40 overflow-y-auto divide-y divide-white/5 font-mono text-xs">
            {bluetoothLogs.length === 0 ? (
              <div className="py-4 text-center text-slate-500">
                No commands transmitted yet.
              </div>
            ) : (
              bluetoothLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="py-1.5 flex items-baseline gap-2.5 text-[11px]"
                >
                  <span className="text-slate-500 tabular-nums shrink-0">
                    {entry.timestamp}
                  </span>
                  <span
                    className={`font-semibold shrink-0 w-6 ${
                      entry.direction === 'TX'
                        ? 'text-emerald-400'
                        : entry.direction === 'RX'
                        ? 'text-blue-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {entry.direction}
                  </span>
                  <span className="font-semibold text-slate-100 bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                    {entry.payload}
                  </span>
                  <span className="text-slate-400 font-sans truncate">
                    {entry.note}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
