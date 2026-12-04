import React from 'react'

// next/og renders with Satori: inline styles only, no CSS variables
const OG_COLORS = {
  ground: '#F6F5F2',
  card: '#FFFFFF',
  line: '#E4E2DC',
  ink: '#1B1A18',
  muted: '#6B6862',
  accent: '#C2410C',
}

export const OG_FONT_SANS = 'Geist'
export const OG_FONT_MONO = 'Geist Mono'

type Props = {
  name: string
  headline: string
  role: string
  site: string
  photo: string
}

const OgCard = ({ name, headline, role, site, photo }: Props) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        padding: 56,
        background: OG_COLORS.ground,
        fontFamily: OG_FONT_SANS,
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 56,
          padding: '56px 64px',
          background: OG_COLORS.card,
          border: `2px solid ${OG_COLORS.line}`,
          borderRadius: 36,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontFamily: OG_FONT_MONO,
              fontSize: 26,
              color: OG_COLORS.muted,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: OG_COLORS.accent,
              }}
            />
            {role}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div
              style={{
                fontSize: 76,
                fontWeight: 600,
                lineHeight: 1.06,
                letterSpacing: '-0.028em',
                color: OG_COLORS.ink,
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontSize: 36,
                lineHeight: 1.3,
                letterSpacing: '-0.012em',
                color: OG_COLORS.muted,
              }}
            >
              {headline}
            </div>
          </div>
          <div
            style={{
              fontFamily: OG_FONT_MONO,
              fontSize: 26,
              color: OG_COLORS.muted,
            }}
          >
            {site}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt=""
          width={300}
          height={300}
          style={{ borderRadius: 32, border: `2px solid ${OG_COLORS.line}` }}
        />
      </div>
    </div>
  )
}

export default OgCard
