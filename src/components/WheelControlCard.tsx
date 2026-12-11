import { ArrowDown, ArrowUp } from 'lucide-react';
import { AXLE_META, RELAY_CHANNELS } from '../data/hardwareConfig';
import type { AxleId, ControlMode, RelayIndex, ValveAction } from '../types/suspension';

interface AxleControlCardProps {
  axleId: AxleId;
  psi: number;
  relays: Record<RelayIndex, boolean>;
  controlMode: ControlMode;
  onAxleAction: (axleId: AxleId, action: ValveAction, active: boolean) => void;
  overlay?: boolean;
}

export function AxleControlCard({
  axleId,
  psi,
  relays,
  controlMode,
  onAxleAction,
  overlay = false,
}: AxleControlCardProps) {
  const meta = AXLE_META[axleId];
  const inflateCh = RELAY_CHANNELS.find((c) => c.id === meta.inflateRelayId)!;
  const deflateCh = RELAY_CHANNELS.find((c) => c.id === meta.deflateRelayId)!;

  const isInflating = relays[meta.inflateRelayId];
  const isDeflating = relays[meta.deflateRelayId];

  const pct = Math.min(100, Math.max(0, Math.round((psi / 140) * 100)));

  const handlePressStart = (action: ValveAction) => {
    if (controlMode === 'momentary') {
      onAxleAction(axleId, action, true);
    } else {
      const current = action === 'inflate' ? isInflating : isDeflating;
      onAxleAction(axleId, action, !current);
    }
  };

  const handlePressEnd = (action: ValveAction) => {
    if (controlMode === 'momentary') {
      onAxleAction(axleId, action, false);
    }
  };

  const borderClass = isInflating
    ? 'border-emerald-500/70'
    : isDeflating
    ? 'border-amber-500/70'
    : 'border-white/10';

  return (
    <div
      className={`rounded-2xl border transition-colors flex flex-col ${
        overlay
          ? `bg-[#121923]/90 backdrop-blur-md shadow-lg shadow-black/40 p-3.5 gap-2.5 ${borderClass}`
          : `bg-[#121923] p-3.5 gap-2.5 ${borderClass}`
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-slate-100 truncate tracking-tight">
            {meta.shortLabel}
          </h3>
          <p className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
            CH{inflateCh.id}·{inflateCh.arduinoPin} / CH{deflateCh.id}·{deflateCh.arduinoPin}
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-lg font-bold font-mono tabular-nums text-white">
            {psi.toFixed(0)}
          </span>
          <span className="text-[10px] font-mono text-slate-400 ml-1">PSI</span>
        </div>
      </div>

      {/* Pressure Gauge Track */}
      <div className="w-full h-1.5 bg-slate-800/90 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-150 ${
            isInflating
              ? 'bg-emerald-400'
              : isDeflating
              ? 'bg-amber-400'
              : 'bg-slate-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Dual Solenoid Momentary/Latch Rocker Controls */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onPointerDown={() => handlePressStart('inflate')}
          onPointerUp={() => handlePressEnd('inflate')}
          onPointerLeave={() => handlePressEnd('inflate')}
          onPointerCancel={() => handlePressEnd('inflate')}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              handlePressStart('inflate');
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handlePressEnd('inflate');
            }
          }}
          aria-pressed={isInflating}
          className={`touch-rocker min-h-[46px] px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition-all duration-150 active:scale-[0.97] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
            isInflating
              ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25'
          }`}
        >
          <ArrowUp className="w-4 h-4 shrink-0" />
          <span>Up</span>
        </button>

        <button
          type="button"
          onPointerDown={() => handlePressStart('deflate')}
          onPointerUp={() => handlePressEnd('deflate')}
          onPointerLeave={() => handlePressEnd('deflate')}
          onPointerCancel={() => handlePressEnd('deflate')}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              handlePressStart('deflate');
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handlePressEnd('deflate');
            }
          }}
          aria-pressed={isDeflating}
          className={`touch-rocker min-h-[46px] px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition-all duration-150 active:scale-[0.97] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
            isDeflating
              ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/25'
              : 'bg-amber-500/12 border-amber-500/30 text-amber-200 hover:bg-amber-500/22'
          }`}
        >
          <ArrowDown className="w-4 h-4 shrink-0" />
          <span>Down</span>
        </button>
      </div>
    </div>
  );
}
