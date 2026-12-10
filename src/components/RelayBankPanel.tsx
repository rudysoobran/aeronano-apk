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
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h3 className="text-xs font-semibold text-slate-900">
            8-Channel Relay Bank
          </h3>
          <span className="text-[11px] font-mono text-slate-500">
            D2–D9 · {activeLowLogic ? 'ACTIVE_LOW' : 'ACTIVE_HIGH'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLog((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
        >
          <span>Bluetooth Monitor ({bluetoothLogs.length})</span>
          {showLog ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Single-Row 8-Channel Relay Strip */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-3">
        {RELAY_CHANNELS.map((ch) => {
          const isOn = relays[ch.id];
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onToggleRelay(ch.id, !isOn)}
              aria-pressed={isOn}
              className={`px-2.5 py-2 rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                isOn
                  ? ch.action === 'inflate'
                    ? 'bg-emerald-600 border-emerald-700 text-white'
                    : 'bg-amber-600 border-amber-700 text-white'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950 hover:bg-emerald-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-mono font-semibold">
                  CH{ch.id}
                </span>
                <span className="text-[10px] font-mono opacity-80">
                  {ch.arduinoPin}
                </span>
              </div>
              <div className="text-[11px] font-medium mt-0.5 truncate">
                {ch.wheel} {ch.action === 'inflate' ? 'Up' : 'Dn'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable M5 Core2 Bluetooth Command Log */}
      {showLog && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-slate-700">
              M5 Core2 AWS · BLE GATT Command Stream
            </span>
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-emerald-100 border border-emerald-300 text-emerald-950 hover:bg-emerald-200 rounded transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>
          <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 font-mono text-xs">
            {bluetoothLogs.length === 0 ? (
              <div className="py-4 text-center text-slate-400">
                No commands transmitted yet.
              </div>
            ) : (
              bluetoothLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="py-1.5 flex items-baseline gap-2.5 text-[11px]"
                >
                  <span className="text-slate-400 tabular-nums shrink-0">
                    {entry.timestamp}
                  </span>
                  <span
                    className={`font-semibold shrink-0 w-6 ${
                      entry.direction === 'TX'
                        ? 'text-emerald-700'
                        : entry.direction === 'RX'
                        ? 'text-blue-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {entry.direction}
                  </span>
                  <span className="font-semibold text-slate-900 bg-gray-100 px-1.5 py-0.5 rounded shrink-0">
                    {entry.payload}
                  </span>
                  <span className="text-slate-600 font-sans truncate">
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
