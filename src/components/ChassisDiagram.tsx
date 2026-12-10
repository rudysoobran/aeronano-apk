import { WHEEL_META } from '../data/hardwareConfig';
import type { ControlMode, RelayIndex, ValveAction, WheelId } from '../types/suspension';
import { WheelControlCard } from './WheelControlCard';

interface ChassisDiagramProps {
  relays: Record<RelayIndex, boolean>;
  wheelPsi: Record<WheelId, number>;
  tankPsi: number;
  controlMode: ControlMode;
  onChangeControlMode: (mode: ControlMode) => void;
  onWheelAction: (wheelId: WheelId, action: ValveAction, active: boolean) => void;
}

export function ChassisDiagram({
  relays,
  wheelPsi,
  tankPsi,
  controlMode,
  onChangeControlMode,
  onWheelAction,
}: ChassisDiagramProps) {
  const getCornerState = (wheelId: WheelId) => {
    const meta = WHEEL_META[wheelId];
    const inflating = relays[meta.inflateRelayId];
    const deflating = relays[meta.deflateRelayId];
    return { inflating, deflating, psi: wheelPsi[wheelId] };
  };

  const fl = getCornerState('FL');
  const fr = getCornerState('FR');
  const rl = getCornerState('RL');
  const rr = getCornerState('RR');

  const lineColor = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#059669';
    if (deflating) return '#D97706';
    return '#CBD5E1';
  };

  const bagStroke = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#059669';
    if (deflating) return '#D97706';
    return '#94A3B8';
  };

  const bagFill = (inflating: boolean, deflating: boolean) => {
    if (inflating) return '#D1FAE5';
    if (deflating) return '#FEF3C7';
    return '#F1F5F9';
  };

  const corners: Array<{
    id: WheelId;
    label: string;
    state: ReturnType<typeof getCornerState>;
    cx: number;
    cy: number;
    pathD: string;
    exhaustX: number;
    exhaustY: number;
  }> = [
    {
      id: 'FL',
      label: 'FL',
      state: fl,
      cx: 196,
      cy: 86,
      pathD: 'M 268 184 L 236 184 L 236 86 L 218 86',
      exhaustX: 158,
      exhaustY: 86,
    },
    {
      id: 'FR',
      label: 'FR',
      state: fr,
      cx: 404,
      cy: 86,
      pathD: 'M 332 184 L 364 184 L 364 86 L 382 86',
      exhaustX: 442,
      exhaustY: 86,
    },
    {
      id: 'RL',
      label: 'RL',
      state: rl,
      cx: 196,
      cy: 334,
      pathD: 'M 268 208 L 236 208 L 236 334 L 218 334',
      exhaustX: 158,
      exhaustY: 334,
    },
    {
      id: 'RR',
      label: 'RR',
      state: rr,
      cx: 404,
      cy: 334,
      pathD: 'M 332 208 L 364 208 L 364 334 L 382 334',
      exhaustX: 442,
      exhaustY: 334,
    },
  ];

  const anyInflating = fl.inflating || fr.inflating || rl.inflating || rr.inflating;

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Compact Header with inline Momentary / Latch Mode Switch */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-semibold text-slate-900 text-sm">
            Chassis Suspension Control
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Tank {Math.round(tankPsi)} PSI
          </span>
        </div>

        <div
          className="inline-flex items-center gap-1 p-0.5 bg-gray-100 rounded-lg"
          role="group"
          aria-label="Button actuation mode"
        >
          <button
            type="button"
            onClick={() => onChangeControlMode('momentary')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              controlMode === 'momentary'
                ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50 border border-transparent'
            }`}
          >
            Hold
          </button>
          <button
            type="button"
            onClick={() => onChangeControlMode('latch')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              controlMode === 'latch'
                ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                : 'text-slate-600 hover:text-slate-900 hover:bg-emerald-50 border border-transparent'
            }`}
          >
            Latch
          </button>
        </div>
      </div>

      {/* Interactive Chassis SVG with Overlaid 4-Corner Wheel Controls */}
      <div className="relative w-full py-2 sm:min-h-[410px] flex items-center justify-center flex-1">
        <svg
          viewBox="0 0 600 420"
          className="w-full max-w-[580px] h-auto"
          role="img"
          aria-label="Top-down 4-wheel air suspension chassis schematic with overlaid corner controls"
        >
          {/* Subtle Chassis Frame */}
          <rect
            x="212"
            y="36"
            width="176"
            height="348"
            rx="34"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          {/* Front Direction Indicator */}
          <path
            d="M 265 50 L 300 42 L 335 50"
            fill="none"
            stroke="#94A3B8"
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
          <line x1="214" y1="86" x2="386" y2="86" stroke="#E2E8F0" strokeWidth="4" />
          <line x1="214" y1="334" x2="386" y2="334" stroke="#E2E8F0" strokeWidth="4" />
          {/* Center Spine */}
          <line x1="300" y1="86" x2="300" y2="334" stroke="#E2E8F0" strokeWidth="3" />

          {/* Air Supply Tank -> Valve Manifold Line */}
          <line
            x1="300"
            y1="274"
            x2="300"
            y2="220"
            stroke={anyInflating ? '#059669' : '#CBD5E1'}
            strokeWidth="2.5"
            className={anyInflating ? 'animate-air-flow' : ''}
          />

          {/* Air Lines from 8-Valve Manifold to Corners */}
          {corners.map((c) => {
            const active = c.state.inflating || c.state.deflating;
            return (
              <g key={`line-${c.id}`}>
                <path
                  d={c.pathD}
                  fill="none"
                  stroke={lineColor(c.state.inflating, c.state.deflating)}
                  strokeWidth={active ? '2.5' : '1.75'}
                  strokeLinejoin="round"
                  className={active ? 'animate-air-flow' : ''}
                />
                {c.state.deflating && (
                  <line
                    x1={c.cx}
                    y1={c.cy}
                    x2={c.exhaustX}
                    y2={c.exhaustY}
                    stroke="#D97706"
                    strokeWidth="2"
                    className="animate-air-flow"
                  />
                )}
              </g>
            );
          })}

          {/* 8-Valve Manifold Block */}
          <rect
            x="264"
            y="170"
            width="72"
            height="50"
            rx="6"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          <text
            x="300"
            y="191"
            textAnchor="middle"
            className="fill-slate-900 text-[10px] font-semibold"
          >
            8-VALVE
          </text>
          <text
            x="300"
            y="205"
            textAnchor="middle"
            className="fill-slate-500 text-[9px] font-mono"
          >
            MANIFOLD
          </text>

          {/* Compressed Air Tank */}
          <rect
            x="260"
            y="274"
            width="80"
            height="36"
            rx="18"
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <text
            x="300"
            y="290"
            textAnchor="middle"
            className="fill-slate-800 text-[9px] font-semibold"
          >
            AIR TANK
          </text>
          <text
            x="300"
            y="302"
            textAnchor="middle"
            className="fill-slate-500 text-[9px] font-mono tabular-nums"
          >
            {Math.round(tankPsi)} PSI
          </text>

          {/* 4 Corner Air Bags / Wheels */}
          {corners.map((c) => {
            const fillPct = Math.min(1, Math.max(0.12, c.state.psi / 140));
            const innerHeight = Math.round(48 * fillPct);
            const innerY = c.cy + 24 - innerHeight;

            return (
              <g key={c.id}>
                <rect
                  x={c.cx - 21}
                  y={c.cy - 28}
                  width="42"
                  height="56"
                  rx="8"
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
                      ? '#6EE7B7'
                      : c.state.deflating
                      ? '#FDE68A'
                      : '#CBD5E1'
                  }
                  opacity="0.75"
                />
                <text
                  x={c.cx}
                  y={c.cy - 6}
                  textAnchor="middle"
                  className="fill-slate-900 text-[10px] font-bold"
                >
                  {c.label}
                </text>
                <text
                  x={c.cx}
                  y={c.cy + 10}
                  textAnchor="middle"
                  className="fill-slate-700 text-[10px] font-mono font-medium tabular-nums"
                >
                  {Math.round(c.state.psi)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Overlaid Wheel Controls (Desktop / Tablet >= sm) */}
        <div className="hidden sm:block absolute top-2 left-0 w-[184px] lg:w-[192px] xl:w-[180px] 2xl:w-[196px] z-10">
          <WheelControlCard
            wheelId="FL"
            psi={wheelPsi.FL}
            relays={relays}
            controlMode={controlMode}
            onWheelAction={onWheelAction}
            overlay
          />
        </div>
        <div className="hidden sm:block absolute top-2 right-0 w-[184px] lg:w-[192px] xl:w-[180px] 2xl:w-[196px] z-10">
          <WheelControlCard
            wheelId="FR"
            psi={wheelPsi.FR}
            relays={relays}
            controlMode={controlMode}
            onWheelAction={onWheelAction}
            overlay
          />
        </div>
        <div className="hidden sm:block absolute bottom-2 left-0 w-[184px] lg:w-[192px] xl:w-[180px] 2xl:w-[196px] z-10">
          <WheelControlCard
            wheelId="RL"
            psi={wheelPsi.RL}
            relays={relays}
            controlMode={controlMode}
            onWheelAction={onWheelAction}
            overlay
          />
        </div>
        <div className="hidden sm:block absolute bottom-2 right-0 w-[184px] lg:w-[192px] xl:w-[180px] 2xl:w-[196px] z-10">
          <WheelControlCard
            wheelId="RR"
            psi={wheelPsi.RR}
            relays={relays}
            controlMode={controlMode}
            onWheelAction={onWheelAction}
            overlay
          />
        </div>
      </div>

      {/* Mobile (< sm) stacked grid beneath SVG */}
      <div className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-2.5 pb-3 sm:hidden">
        <WheelControlCard
          wheelId="FL"
          psi={wheelPsi.FL}
          relays={relays}
          controlMode={controlMode}
          onWheelAction={onWheelAction}
        />
        <WheelControlCard
          wheelId="FR"
          psi={wheelPsi.FR}
          relays={relays}
          controlMode={controlMode}
          onWheelAction={onWheelAction}
        />
        <WheelControlCard
          wheelId="RL"
          psi={wheelPsi.RL}
          relays={relays}
          controlMode={controlMode}
          onWheelAction={onWheelAction}
        />
        <WheelControlCard
          wheelId="RR"
          psi={wheelPsi.RR}
          relays={relays}
          controlMode={controlMode}
          onWheelAction={onWheelAction}
        />
      </div>

      {/* Minimal Legend Footer */}
      <div className="w-full flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
            Inflate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 inline-block" />
            Deflate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 inline-block" />
            Hold
          </span>
        </div>
        <span className="font-mono">Max 140 PSI</span>
      </div>
    </div>
  );
}
