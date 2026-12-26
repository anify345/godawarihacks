import { useState } from 'react';

const TYPE_COLORS = {
  url: '#a33c35',
  domain: '#c47d3b',
  ip: '#8a6b48',
  email: '#4b6c88',
  phone: '#3c7a5c',
  wallet_id: '#6e5c82',
  other: '#8a857b',
};

export default function IndicatorGraph({ caseReference = 'CASE', indicators = [] }) {
  const [selected, setSelected] = useState(null);

  if (indicators.length === 0) return null;

  const width = 680;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;
  const rx = 220;
  const ry = 104;

  const shown = indicators.slice(0, 12);
  const nodes = shown.map((ind, i) => {
    const angle = (2 * Math.PI * i) / shown.length - Math.PI / 2;
    return {
      ...ind,
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry,
      color: TYPE_COLORS[ind.indicator_type] || TYPE_COLORS.other,
    };
  });

  const truncate = (s, n = 22) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s);

  return (
    <div className="graph-wrap">
      <div className="row-between mb-3">
        <div>
          <h3 style={{ fontSize: 15, color: 'var(--paper-light)' }}>Threat relationship graph</h3>
          <p className="text-xs" style={{ color: '#a7a298' }}>
            Click any indicator node to inspect its type, risk level, and source context.
          </p>
        </div>
        <span className="text-mono text-xs" style={{ color: '#a7a298' }}>
          {indicators.length} linked node{indicators.length === 1 ? '' : 's'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="graph-svg"
        role="img"
        aria-label="Threat relationship graph connecting the case to extracted indicators"
      >
        {nodes.map((n) => (
          <line
            key={`edge-${n.id}`}
            x1={cx}
            y1={cy}
            x2={n.x}
            y2={n.y}
            stroke={selected?.id === n.id ? '#e9e6df' : '#404850'}
            strokeWidth={selected?.id === n.id ? 2 : 1.2}
            strokeDasharray={n.risk_level === 'high' ? undefined : '4 3'}
          />
        ))}

        {/* Center Case Node */}
        <g>
          <rect
            x={cx - 64}
            y={cy - 22}
            width="128"
            height="44"
            rx="4"
            fill="#252b30"
            stroke="#a33c35"
            strokeWidth="2"
          />
          <text
            x={cx}
            y={cy - 3}
            textAnchor="middle"
            fill="#e9e6df"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="10"
            fontWeight="600"
          >
            {truncate(caseReference, 16)}
          </text>
          <text
            x={cx}
            y={cy + 11}
            textAnchor="middle"
            fill="#a7a298"
            fontFamily="IBM Plex Sans, sans-serif"
            fontSize="9"
          >
            Active case
          </text>
        </g>

        {/* Indicator Nodes */}
        {nodes.map((n) => {
          const isSel = selected?.id === n.id;
          return (
            <g
              key={n.id}
              className="graph-node"
              onClick={() => setSelected(n)}
              tabIndex={0}
              role="button"
              aria-label={`${n.indicator_type}: ${n.value}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelected(n);
              }}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={isSel ? 12 : 9}
                fill={n.color}
                stroke={isSel ? '#f4f2ed' : '#171a1d'}
                strokeWidth="2"
              />
              <text
                x={n.x}
                y={n.y + 22}
                textAnchor="middle"
                fill="#e9e6df"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="9.5"
              >
                {truncate(n.value, 20)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="graph-legend">
        {Object.entries(TYPE_COLORS)
          .filter(([k]) => shown.some((s) => s.indicator_type === k))
          .map(([k, color]) => (
            <span key={k}>
              <span className="graph-dot" style={{ backgroundColor: color }} />
              {k.toUpperCase()}
            </span>
          ))}
      </div>

      {selected && (
        <div
          className="mt-3"
          style={{
            backgroundColor: '#252b30',
            border: '1px solid #3a4249',
            borderRadius: 4,
            padding: '10px 12px',
            fontSize: 12.5,
          }}
        >
          <div className="row-between">
            <strong className="mono">
              {selected.indicator_type.toUpperCase()}: {selected.value}
            </strong>
            <span style={{ color: '#c8c2b7' }}>Risk: {selected.risk_level}</span>
          </div>
          <div className="text-xs mt-1" style={{ color: '#a7a298' }}>
            Source: {selected.source}
            {selected.context ? ` · ${selected.context}` : ''}
          </div>
        </div>
      )}
    </div>
  );
}
