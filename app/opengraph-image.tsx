import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Signal Spectrum – Interactive Signal Processing'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0f1117',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 72px',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Grid background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Glow */}
        <div
          style={{
            position: 'absolute',
            top: -120,
            right: -120,
            width: 480,
            height: 480,
            background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -80,
            left: -80,
            width: 360,
            height: 360,
            background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />

        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Icon */}
          <div
            style={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <polyline
                points="2,12 5,8 8,16 11,4 14,20 17,10 20,14 22,12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
          <span style={{ color: '#e2e8f0', fontSize: 22, fontWeight: 600, letterSpacing: '-0.3px' }}>
            Signal Spectrum
          </span>
        </div>

        {/* Main content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 64,
              fontWeight: 700,
              color: '#f1f5f9',
              lineHeight: 1.1,
              letterSpacing: '-2px',
            }}
          >
            Interactive Signal
            <br />
            <span
              style={{
                background: 'linear-gradient(90deg, #818cf8, #c084fc)',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              Processing
            </span>
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 24,
              color: '#94a3b8',
              lineHeight: 1.5,
              maxWidth: 680,
            }}
          >
            Visualize convolution, filtering, custom equations, and time-domain operations.
            An educational tool for signals &amp; systems.
          </p>
        </div>

        {/* Signal preview strip */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 0, height: 80 }}>
          {/* Sine wave SVG */}
          <svg width="640" height="80" viewBox="0 0 640 80">
            <defs>
              <linearGradient id="waveGrad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
                <stop offset="30%" stopColor="#6366f1" stopOpacity="1" />
                <stop offset="70%" stopColor="#8b5cf6" stopOpacity="1" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,40 C20,40 30,10 40,10 C50,10 60,70 80,70 C100,70 110,10 130,10 C150,10 160,70 180,70 C200,70 210,10 230,10 C250,10 260,70 280,70 C300,70 310,10 330,10 C350,10 360,70 380,70 C400,70 410,10 430,10 C450,10 460,70 480,70 C500,70 510,10 530,10 C550,10 560,70 580,70 C600,70 620,40 640,40"
              stroke="url(#waveGrad)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    ),
    { ...size }
  )
}
