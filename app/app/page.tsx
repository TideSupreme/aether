'use client'

import { useCallback, type CSSProperties } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const BRAND = {
  primary: '#0A0A0A',
  accent: '#C5A26F',
  bg: '#FAF8F5',
  card: '#FFFFFF',
  muted: '#6B6B6B',
  text: '#111111',
}

export default function LoginPage() {
  const { login, authenticated } = useTideCloak()
  const router = useRouter()

  const onLogin = useCallback(() => {
    login()
  }, [login])

  useEffect(() => {
    if (authenticated) {
      router.push('/home')
    }
  }, [authenticated])

  return (
    <div style={{
      minHeight: '100vh',
      background: BRAND.bg,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '720px', textAlign: 'center' }}>
        {/* Brand Mark */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '32px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: BRAND.primary,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: BRAND.accent,
            fontSize: '28px',
            fontWeight: 700,
            letterSpacing: '-1px'
          }}>A</div>
          <div style={{ fontSize: '42px', fontWeight: 700, letterSpacing: '-2px', color: BRAND.primary }}>Aether</div>
        </div>

        <h1 style={{
          fontSize: '52px',
          lineHeight: 1.05,
          margin: '0 0 16px',
          color: BRAND.primary,
          fontWeight: 700,
          letterSpacing: '-2.5px'
        }}>
          Hypercars.<br />Allocated fairly.<br />Proven on-chain.
        </h1>

        <p style={{
          fontSize: '20px',
          color: BRAND.muted,
          maxWidth: '520px',
          margin: '0 auto 48px',
          lineHeight: 1.5
        }}>
          Anonymous merit verification. Tamper-proof random selection.<br />No dealer can rig it. Only TideCloak makes this possible.
        </p>

        <button
          onClick={onLogin}
          style={{
            background: BRAND.primary,
            color: '#fff',
            padding: '18px 56px',
            fontSize: '18px',
            fontWeight: 600,
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#222'}
          onMouseLeave={(e) => e.currentTarget.style.background = BRAND.primary}
        >
          Continue with Tide
        </button>

        <div style={{ marginTop: '60px', fontSize: '13px', color: BRAND.muted }}>
          Ferrari • Lamborghini • Porsche • Koenigsegg • Bugatti
        </div>
      </div>
    </div>
  )
}
