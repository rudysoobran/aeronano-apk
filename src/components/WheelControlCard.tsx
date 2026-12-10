import { ArrowDown, ArrowUp } from 'lucide-react';
import { RELAY_CHANNELS, WHEEL_META } from '../data/hardwareConfig';
import type { ControlMode, RelayIndex, ValveAction, WheelId } from '../types/suspension';

interface WheelControlCardProps {
  wheelId: WheelId;
  psi: number;
  relays: Record<RelayIndex, boolean>;
  controlMode: ControlMode;
  onWheelAction: (wheelId: WheelId, action: ValveAction, active: boolean) => void;
  overlay?: boolean;
}

export function WheelControlCard({
  wheelId,
  psi,
  relays,
  controlMode,
  onWheelAction,
  overlay = false,
}: WheelControlCardProps) {
  const meta = WHEEL_META[wheelId];
  const inflateCh = RELAY_CHANNELS.find((c) => c.id === meta.inflateRelayId)!;
  const deflateCh = RELAY_CHANNELS.find((c) => c.id === meta.deflateRelayId)!;

  const isInflating = relays[meta.inflateRelayId];
  const isDeflating = relays[meta.deflateRelayId];

  const pct = Math.min(100, Math.max(0, Math.round((psi / 140) * 100)));

  const handlePressStart = (action: ValveAction) => {
    if (controlMode === 'momentary') {
      onWheelAction(wheelId, action, true);
    } else {
      const current = action === 'inflate' ? isInflating : isDeflating;
      onWheelAction(wheelId, action, !current);
    }
  };

  const handlePressEnd = (action: ValveAction) => {
    if (controlMode === 'momentary') {
      onWheelAction(wheelId, action, false);
    }
  };

  const borderClass = isInflating
    ? 'border-emerald-500'
    : isDeflating
    ? 'border-amber-500'
    : 'border-slate-300';

  return (
    <div
      className={`rounded-xl border transition-colors flex flex-col ${
        overlay
          ? `bg-white/95 backdrop-blur-xs shadow-sm p-3 gap-2 ${borderClass}`
          : `bg-white p-3.5 gap-2.5 ${borderClass}`
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-slate-900 truncate">
            {meta.label}
          </h3>
          <p className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
            CH{inflateCh.id}·{inflateCh.arduinoPin} / CH{deflateCh.id}·{deflateCh.arduinoPin}
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-base font-semibold font-mono tabular-nums text-slate-900">
            {psi.toFixed(0)}
          </span>
          <span className="text-[10px] font-mono text-slate-500 ml-0.5">PSI</span>
        </div>
      </div>

      {/* Pressure Gauge Track */}
      <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-150 ${
            isInflating ? 'bg-emerald-600' : isDeflating ? 'bg-amber-600' : 'bg-slate-600'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Dual Solenoid Momentary/Latch Controls */}
      <div className="grid grid-cols-2 gap-1.5">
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
          className={`min-h-[40px] px-2 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 select-none transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
            isInflating
              ? 'bg-emerald-600 border-emerald-700 text-white'
              : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
          }`}
        >
          <ArrowUp className="w-3.5 h-3.5 shrink-0" />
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
          className={`min-h-[40px] px-2 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 select-none transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
            isDeflating
              ? 'bg-amber-600 border-amber-700 text-white'
              : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
          }`}
        >
          <ArrowDown className="w-3.5 h-3.5 shrink-0" />
          <span>Down</span>
        </button>
      </div>
    </div>
  );
}
