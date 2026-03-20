import { useAuth } from '@/hooks/useAuth'

const animStyles = `
  @keyframes pulse-ring {
    0%, 100% { transform: scale(1); opacity: 0.7; }
    50%       { transform: scale(1.2); opacity: 0.15; }
  }
  @keyframes dash-flow {
    to { stroke-dashoffset: -100; }
  }
  @keyframes dash-flow-rev {
    to { stroke-dashoffset: 100; }
  }
  @keyframes hub-breathe {
    0%, 100% { filter: drop-shadow(0 0 10px #5E6AD2) drop-shadow(0 0 30px rgba(94,106,210,0.6)); }
    50%       { filter: drop-shadow(0 0 20px #00E5FF) drop-shadow(0 0 60px rgba(0,229,255,0.5)); }
  }
  @keyframes hue-drift {
    0%, 100% { filter: hue-rotate(0deg) brightness(1.1); }
    33%       { filter: hue-rotate(25deg) brightness(1.3); }
    66%       { filter: hue-rotate(-15deg) brightness(1); }
  }
  @keyframes scan-line {
    0%   { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }
  @keyframes slide-up {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes blink-dot {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.25; }
  }
  @keyframes orbit-slow {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }

  .lp-dash-fwd  { stroke-dasharray: 7 14; animation: dash-flow     1.6s linear infinite; }
  .lp-dash-rev  { stroke-dasharray: 7 14; animation: dash-flow-rev  2.2s linear infinite; }
  .lp-dash-slow { stroke-dasharray: 5 18; animation: dash-flow      3.4s linear infinite; }

  .lp-hub-glow  { animation: hub-breathe 3s ease-in-out infinite; }
  .lp-hue       { animation: hue-drift   5s ease-in-out infinite; }

  .lp-float-1 { animation: slide-up 0.55s ease-out 0.05s both; }
  .lp-float-2 { animation: slide-up 0.55s ease-out 0.2s  both; }

  .lp-node-ring { animation: pulse-ring 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  .lp-blink     { animation: blink-dot 1.4s ease-in-out infinite; }
`

export function LoginPage() {
  const { loginUrl } = useAuth()

  const W = 500
  const H = 460
  const cx = W / 2
  const cy = H / 2

  const nodes = [
    { id: 'llm',  x: cx,       y: cy - 155, label: 'LLM',  color: '#00E5FF', dash: 'lp-dash-fwd',  delay: '0s' },
    { id: 'blob', x: cx + 134, y: cy - 78,  label: 'BLOB', color: '#FF006E', dash: 'lp-dash-rev',  delay: '0.28s' },
    { id: 'auth', x: cx + 134, y: cy + 78,  label: 'AUTH', color: '#39FF14', dash: 'lp-dash-slow', delay: '0.56s' },
    { id: 'api',  x: cx,       y: cy + 155, label: 'API',  color: '#FFB800', dash: 'lp-dash-fwd',  delay: '0.14s' },
    { id: 'db',   x: cx - 134, y: cy + 78,  label: 'DB',   color: '#B44FFF', dash: 'lp-dash-rev',  delay: '0.42s' },
    { id: 'mqtt', x: cx - 134, y: cy - 78,  label: 'MQTT', color: '#FF6B35', dash: 'lp-dash-slow', delay: '0.7s' },
  ]

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'var(--color-bg)', overflow: 'hidden', position: 'relative' }}
    >
      <style>{animStyles}</style>

      {/* Scanline */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
        <div style={{
          position: 'absolute', left: 0, right: 0, height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(0,229,255,0.18) 50%, transparent 100%)',
          animation: 'scan-line 9s linear infinite',
        }} />
      </div>

      {/* Noise grain */}
      <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', opacity: 0.035, pointerEvents: 'none', zIndex: 0 }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)"/>
      </svg>

      {/* Layout: stacked mobile, side-by-side desktop */}
      <div className="relative z-10 w-full max-w-5xl mx-6 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-20 py-14">

        {/* ── HERO ILLUSTRATION ── */}
        <div className="flex-1 flex items-center justify-center w-full lp-float-1">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            style={{ maxWidth: 500 }}
            className="lp-hue"
          >
            <defs>
              {/* Hub radial gradient */}
              <radialGradient id="hub-fill" cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor="#ffffff" stopOpacity="1"/>
                <stop offset="45%"  stopColor="#5E6AD2" stopOpacity="0.85"/>
                <stop offset="100%" stopColor="#3B00FF" stopOpacity="0"/>
              </radialGradient>

              {/* Glow filter - soft */}
              <filter id="glow-soft" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              {/* Glow filter - strong */}
              <filter id="glow-strong" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>

              {/* Per-connector line gradients */}
              {nodes.map(n => (
                <linearGradient key={`g-${n.id}`} id={`g-${n.id}`}
                  x1={cx} y1={cy} x2={n.x} y2={n.y} gradientUnits="userSpaceOnUse">
                  <stop offset="0%"   stopColor="#5E6AD2" stopOpacity="0.9"/>
                  <stop offset="100%" stopColor={n.color}  stopOpacity="0.9"/>
                </linearGradient>
              ))}

              {/* Orbit ring clip */}
              <clipPath id="orbit-clip">
                <rect width={W} height={H}/>
              </clipPath>
            </defs>

            {/* Grid */}
            <pattern id="lp-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(94,106,210,0.07)" strokeWidth="0.5"/>
            </pattern>
            <rect width={W} height={H} fill="url(#lp-grid)"/>

            {/* Orbit rings */}
            <circle cx={cx} cy={cy} r={178} fill="none" stroke="rgba(94,106,210,0.09)" strokeWidth="0.75" strokeDasharray="3 9"/>
            <circle cx={cx} cy={cy} r={108} fill="none" stroke="rgba(0,229,255,0.07)"   strokeWidth="0.75" strokeDasharray="2 7"/>

            {/* Connector lines */}
            {nodes.map((n, _i) => (
              <g key={`line-${n.id}`}>
                {/* base faint line */}
                <line x1={cx} y1={cy} x2={n.x} y2={n.y}
                  stroke={`url(#g-${n.id})`} strokeWidth="1" strokeOpacity="0.25"/>
                {/* animated dashes */}
                <line x1={cx} y1={cy} x2={n.x} y2={n.y}
                  stroke={n.color} strokeWidth="1.5"
                  filter="url(#glow-soft)"
                  className={n.dash}
                  style={{ animationDelay: n.delay }}/>
              </g>
            ))}

            {/* Hub outer pulsing ring */}
            <circle cx={cx} cy={cy} r={42}
              fill="rgba(94,106,210,0.12)"
              stroke="rgba(94,106,210,0.5)" strokeWidth="1"
              className="lp-node-ring"
              style={{ animationDuration: '2.6s' }}/>

            {/* Hub glow body */}
            <circle cx={cx} cy={cy} r={28}
              fill="url(#hub-fill)"
              filter="url(#glow-strong)"
              className="lp-hub-glow"/>

            {/* Hub core */}
            <circle cx={cx} cy={cy} r={16} fill="white" fillOpacity="0.97"/>

            {/* Hub icon: bolt */}
            <text x={cx} y={cy + 6} textAnchor="middle"
              fontSize="15" fill="#2e2e2e" fontWeight="bold" style={{ userSelect: 'none' }}>
              ⚡
            </text>

            {/* Outer nodes */}
            {nodes.map((n, i) => (
              <g key={`node-${n.id}`}>
                {/* outer pulse ring */}
                <circle cx={n.x} cy={n.y} r={20}
                  fill="none" stroke={n.color} strokeWidth="0.75"
                  className="lp-node-ring"
                  style={{ animationDelay: `${i * 0.45}s`, animationDuration: '3.2s' }}/>
                {/* node background */}
                <circle cx={n.x} cy={n.y} r={13}
                  fill={n.color} fillOpacity="0.18"
                  stroke={n.color} strokeWidth="1.5"
                  filter="url(#glow-soft)"/>
                {/* node dot */}
                <circle cx={n.x} cy={n.y} r={5} fill={n.color}/>
                {/* label */}
                <text x={n.x} y={n.y - 25} textAnchor="middle"
                  fontSize="8.5" fill={n.color}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="700" letterSpacing="0.09em">
                  {n.label}
                </text>
              </g>
            ))}

            {/* Corner bracket accents */}
            {/* top-left */}
            <line x1="0"  y1="0"  x2="36" y2="0"  stroke="rgba(0,229,255,0.45)" strokeWidth="2"/>
            <line x1="0"  y1="0"  x2="0"  y2="36" stroke="rgba(0,229,255,0.45)" strokeWidth="2"/>
            {/* top-right */}
            <line x1={W}    y1="0"  x2={W-36} y2="0"  stroke="rgba(255,0,110,0.45)" strokeWidth="2"/>
            <line x1={W}    y1="0"  x2={W}    y2="36" stroke="rgba(255,0,110,0.45)" strokeWidth="2"/>
            {/* bottom-left */}
            <line x1="0"  y1={H}   x2="36" y2={H}    stroke="rgba(255,0,110,0.45)" strokeWidth="2"/>
            <line x1="0"  y1={H}   x2="0"  y2={H-36} stroke="rgba(255,0,110,0.45)" strokeWidth="2"/>
            {/* bottom-right */}
            <line x1={W}    y1={H}   x2={W-36} y2={H}    stroke="rgba(0,229,255,0.45)" strokeWidth="2"/>
            <line x1={W}    y1={H}   x2={W}    y2={H-36} stroke="rgba(0,229,255,0.45)" strokeWidth="2"/>

            {/* Status bar */}
            <circle cx={cx - 54} cy={H - 24} r={4} fill="#39FF14" className="lp-blink"/>
            <text x={cx - 46} y={H - 20} fontSize="8.5" fill="rgba(57,255,20,0.75)"
              fontFamily="'JetBrains Mono', monospace" letterSpacing="0.08em">
              6 CONNECTORS ONLINE
            </text>
          </svg>
        </div>

        {/* ── LOGIN CARD ── */}
        <div className="w-full max-w-sm lp-float-2">
          {/* Brand */}
          <div className="text-center mb-10">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-[var(--radius-lg)] mb-5"
              style={{
                background: 'var(--color-accent)',
                boxShadow: '0 0 0 6px var(--color-focus-ring), 0 0 32px rgba(94,106,210,0.45)',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <h1
              className="text-2xl tracking-tight mb-2"
              style={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', monospace",
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '-0.02em',
              }}
            >
              ConnectIQ
            </h1>
            <p
              className="text-sm"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                color: 'var(--palette-warm-400)',
                letterSpacing: '0.02em',
              }}
            >
              connector test bench
            </p>
          </div>

          {/* Card */}
          <div
            className="rounded-[var(--radius-lg)] p-8"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-md), 0 0 40px rgba(94,106,210,0.18)',
            }}
          >
            <p
              className="text-sm mb-6 text-center"
              style={{
                color: 'var(--color-text-secondary)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 'var(--font-size-xs)',
                lineHeight: 'var(--line-height-relaxed)',
              }}
            >
              Sign in to upload files and test AI connectors
            </p>

            <a
              href={loginUrl}
              className="flex items-center justify-center gap-3 w-full h-11 rounded-[var(--radius-md)] text-sm font-medium transition-all duration-150"
              style={{
                background: 'var(--color-fg)',
                color: 'var(--color-surface)',
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: '0.01em',
              }}
              data-testid="login-button"
              onMouseEnter={e => { e.currentTarget.style.opacity = '0.85' }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in with Google
            </a>
          </div>

          <p
            className="text-center mt-6"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '11px',
              color: 'var(--palette-warm-400)',
              letterSpacing: '0.04em',
            }}
          >
            blob / llm / auth
          </p>
        </div>
      </div>
    </div>
  )
}
