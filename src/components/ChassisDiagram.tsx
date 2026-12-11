import { AXLE_META } from '../data/hardwareConfig';
import type { AxleId, ControlMode, RelayIndex, ValveAction } from '../types/suspension';
import { AxleControlCard } from './WheelControlCard';

interface ChassisDiagramProps {
  relays: Record<RelayIndex, boolean>;
  axlePsi: Record<AxleId, number>;
  tankPsi: number;
  controlMode: ControlMode;
  onChangeControlMode: (mode: ControlMode) => void;
  onAxleAction: (axleId: AxleId, action: ValveAction, active: boolean) => void;
}

export function ChassisDiagram({
  relays,
  axlePsi,
  tankPsi,
  controlMode,
  onChangeControlMode,
  onAxleAction,
}: ChassisDiagramProps) {
  const getAxleState = (axleId: AxleId) => {
    const meta = AXLE_META[axleId];
    const inflating = relays[meta.inflateRelayId];
    const deflating = relays[meta.deflateRelayId];
    return { inflating, deflating, psi: axlePsi[axleId] };
  };

  const front = getAxleState('front');
  const rear = getAxleState('rear');

  const lineColor = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#34D399';
    if (deflating) return '#FBBF24';
    return '#334155';
  };

  const bagStroke = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#34D399';
    if (deflating) return '#FBBF24';
    return '#475569';
  };

  const bagFill = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#064E3B';
    if (deflating) return '#78350F';
    return '#151E2B';
  };

  const corners = [
    { id: 'FL', label: 'FL', state: front, cx: 196, cy: 86, exhaustX: 156, exhaustY: 86 },
    { id: 'FR', label: 'FR', state: front, cx: 404, cy: 86, exhaustX: 444, exhaustY: 86 },
    { id: 'RL', label: 'RL', state: rear, cx: 196, cy: 334, exhaustX: 156, exhaustY: 334 },
    { id: 'RR', label: 'RR', state: rear, cx: 404, cy: 334, exhaustX: 444, exhaustY: 334 },
  ];

  const anyInflating = front.inflating || rear.inflating;
  const frontActive = front.inflating || front.deflating;
  const rearActive = rear.inflating || rear.deflating;

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Compact Header with inline Momentary / Latch Mode Switch */}
      <div className="w-full flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <h2 className="font-semibold text-slate-100 text-sm truncate">
            Chassis Air Telemetry
          </h2>
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
            <span>Tank {Math.round(tankPsi)} PSI</span>
            <span aria-hidden="true">·</span>
            <span>4-Valve</span>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-[#0B1017] border border-white/10 rounded-xl shrink-0"
          role="group"
          aria-label="Button actuation mode"
        >
          <button
            type="button"
            onClick={() => onChangeControlMode('momentary')}
            className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              controlMode === 'momentary'
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Hold
          </button>
          <button
            type="button"
            onClick={() => onChangeControlMode('latch')}
            className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              controlMode === 'latch'
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Latch
          </button>
        </div>
      </div>

      {/* Samsung S20 Compact Mobile Telemetry Summary Strip (< sm) */}
      <div className="grid grid-cols-3 gap-2 pt-3 pb-1 sm:hidden">
        <div className="rounded-xl bg-[#0B1017] border border-white/10 px-2.5 py-2 text-center">
          <div className="text-[11px] text-slate-400">Front</div>
          <div className="text-lg font-bold font-mono tabular-nums text-white leading-tight mt-0.5">
            {Math.round(axlePsi.front)}
            <span className="text-[10px] font-normal text-slate-400 ml-0.5">PSI</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#0B1017] border border-white/10 px-2.5 py-2 text-center">
          <div className="text-[11px] text-slate-400">Tank</div>
          <div className="text-lg font-bold font-mono tabular-nums text-emerald-300 leading-tight mt-0.5">
            {Math.round(tankPsi)}
            <span className="text-[10px] font-normal text-slate-400 ml-0.5">PSI</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#0B1017] border border-white/10 px-2.5 py-2 text-center">
          <div className="text-[11px] text-slate-400">Rear</div>
          <div className="text-lg font-bold font-mono tabular-nums text-white leading-tight mt-0.5">
            {Math.round(axlePsi.rear)}
            <span className="text-[10px] font-normal text-slate-400 ml-0.5">PSI</span>
          </div>
        </div>
      </div>

      {/* Interactive Chassis SVG with Overlaid Front & Rear Axle Controls on >= sm */}
      <div className="relative w-full py-2 sm:min-h-[410px] flex items-center justify-center flex-1">
        <svg
          viewBox="0 0 600 420"
          className="w-full max-w-[290px] sm:max-w-[580px] h-auto"
          role="img"
          aria-label="Top-down 4-channel air suspension chassis schematic with front and rear axle valve manifold"
        >
          {/* Subtle Chassis Frame */}
          <rect
            x="212"
            y="36"
            width="176"
            height="348"
            rx="34"
            fill="#0D141D"
            stroke="#334155"
            strokeWidth="1.75"
          />
          {/* Front Direction Indicator */}
          <path
            d="M 265 50 L 300 42 L 335 50"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="300"
            y="66"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-medium"
          >
            FRONT
          </text>

          {/* Front & Rear Axles */}
          <line x1="214" y1="86" x2="386" y2="86" stroke="#1E293B" strokeWidth="4" />
          <line x1="214" y1="334" x2="386" y2="334" stroke="#1E293B" strokeWidth="4" />
          {/* Center Spine */}
          <line x1="300" y1="86" x2="300" y2="334" stroke="#1E293B" strokeWidth="3" />

          {/* Air Supply Tank -> 4-Valve Manifold Line */}
          <line
            x1="300"
            y1="262"
            x2="300"
            y2="208"
            stroke={anyInflating ? '#34D399' : '#334155'}
            strokeWidth="2.75"
            className={anyInflating ? 'animate-air-flow' : ''}
          />

          {/* Front Axle Air Feed Line (Single Front Supply -> T-Split to FL & FR) */}
          <path
            d="M 300 160 L 300 86 M 218 86 L 382 86"
            fill="none"
            stroke={lineColor(front.inflating, front.deflating)}
            strokeWidth={frontActive ? '3' : '2'}
            strokeLinejoin="round"
            className={frontActive ? 'animate-air-flow' : ''}
          />

          {/* Rear Axle Air Feed Line (Single Rear Supply -> T-Split to RL & RR) */}
          <path
            d="M 264 184 L 244 184 L 244 334 M 218 334 L 382 334"
            fill="none"
            stroke={lineColor(rear.inflating, rear.deflating)}
            strokeWidth={rearActive ? '3' : '2'}
            strokeLinejoin="round"
            className={rearActive ? 'animate-air-flow' : ''}
          />

          {/* Deflate Exhaust Plumes */}
          {corners.map((c) =>
            c.state.deflating ? (
              <line
                key={`exhaust-${c.id}`}
                x1={c.cx}
                y1={c.cy}
                x2={c.exhaustX}
                y2={c.exhaustY}
                stroke="#FBBF24"
                strokeWidth="2.5"
                className="animate-air-flow"
              />
            ) : null
          )}

          {/* 4-Valve Manifold Block */}
          <rect
            x="264"
            y="160"
            width="72"
            height="48"
            rx="8"
            fill="#141C27"
            stroke="#64748B"
            strokeWidth="1.5"
          />
          <text
            x="300"
            y="181"
            textAnchor="middle"
            className="fill-slate-100 text-[10px] font-semibold"
          >
            4-VALVE
          </text>
          <text
            x="300"
            y="195"
            textAnchor="middle"
            className="fill-slate-400 text-[9px] font-mono"
          >
            MANIFOLD
          </text>

          {/* Compressed Air Tank */}
          <rect
            x="260"
            y="262"
            width="80"
            height="36"
            rx="18"
            fill="#141C27"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <text
            x="300"
            y="278"
            textAnchor="middle"
            className="fill-slate-200 text-[9px] font-semibold"
          >
            AIR TANK
          </text>
          <text
            x="300"
            y="290"
            textAnchor="middle"
            className="fill-emerald-300 text-[9px] font-mono tabular-nums"
          >
            {Math.round(tankPsi)} PSI
          </text>

          {/* 4 Corner Air Bags / Wheels driven by Front & Rear Axle Channels */}
          {corners.map((c) => {
            const fillPct = Math.min(1, Math.max(0.14, c.state.psi / 140));
            const innerHeight = Math.round(48 * fillPct);
            const innerY = c.cy + 24 - innerHeight;

            return (
              <g key={c.id}>
                <rect
                  x={c.cx - 21}
                  y={c.cy - 28}
                  width="42"
                  height="56"
                  rx="9"
                  fill={bagFill(c.state.inflating, c.state.deflating)}
                  stroke={bagStroke(c.state.inflating, c.state.deflating)}
                  strokeWidth="2"
                />
                <rect
                  x={c.cx - 16}
                  y={innerY}
                  width="32"
                  height={innerHeight}
                  rx="4"
                  fill={
                    c.state.inflating
                      ? '#10B981'
                      : c.state.deflating
                      ? '#F59E0B'
                      : '#475569'
                  }
                  opacity="0.7"
                />
                <text
                  x={c.cx}
                  y={c.cy - 6}
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold"
                >
                  {c.label}
                </text>
                <text
                  x={c.cx}
                  y={c.cy + 11}
                  textAnchor="middle"
                  className="fill-slate-100 text-[10px] font-mono font-semibold tabular-nums"
                >
                  {Math.round(c.state.psi)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Overlaid Front & Rear Axle Controls (Tablet / Desktop >= sm) */}
        <div className="hidden sm:block absolute top-2 left-0 w-[198px] lg:w-[208px] z-10">
          <AxleControlCard
            axleId="front"
            psi={axlePsi.front}
            relays={relays}
            controlMode={controlMode}
            onAxleAction={onAxleAction}
            overlay
          />
        </div>
        <div className="hidden sm:block absolute bottom-2 right-0 w-[198px] lg:w-[208px] z-10">
          <AxleControlCard
            axleId="rear"
            psi={axlePsi.rear}
            relays={relays}
            controlMode={controlMode}
            onAxleAction={onAxleAction}
            overlay
          />
        </div>
      </div>

      {/* Minimal Legend Footer */}
      <div className="w-full flex items-center justify-between text-xs text-slate-400 pt-2.5 border-t border-white/10">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400 inline-block" />
            Inflate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 inline-block" />
            Deflate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-600 inline-block" />
            Hold
          </span>
        </div>
        <span className="font-mono">Max 140 PSI</span>
      </div>
    </div>
  );
}
