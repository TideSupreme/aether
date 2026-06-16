'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'

const BRAND = {
  primary: '#0A0A0A',
  accent: '#C5A26F',
  bg: '#FAF8F5',
  card: '#FFFFFF',
  muted: '#6B6B6B',
  success: '#0A7C3D',
}

export default function AetherHome() {
  const { logout, getValueFromIdToken, token } = useTideCloak()
  const [username, setUsername] = useState("")

  useEffect(() => {
    if (token) {
      const name = getValueFromIdToken("preferred_username")
      setUsername(name || "Collector")
    }
  }, [token])

  const onLogout = useCallback(() => logout(), [logout])

  return (
    <div style={{ minHeight: '100vh', background: BRAND.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Top Nav */}
      <nav style={{
        borderBottom: '1px solid #E5E2DB',
        background: BRAND.card,
        padding: '16px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px', height: '32px', background: BRAND.primary, borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: BRAND.accent, fontWeight: 700, fontSize: '18px'
          }}>A</div>
          <span style={{ fontSize: '21px', fontWeight: 700, letterSpacing: '-0.5px' }}>Aether</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', fontSize: '14px' }}>
          <Link href="/home" style={{ color: BRAND.primary, textDecoration: 'none', fontWeight: 500 }}>Dashboard</Link>
          <Link href="/apply" style={{ color: BRAND.muted, textDecoration: 'none' }}>Apply</Link>
          <Link href="/my-apps" style={{ color: BRAND.muted, textDecoration: 'none' }}>My Applications</Link>
          <Link href="/draws" style={{ color: BRAND.muted, textDecoration: 'none' }}>Live Draws</Link>
          <button onClick={onLogout} style={{
            background: 'transparent', border: '1px solid #ddd', padding: '8px 16px',
            borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: BRAND.muted
          }}>Sign out</button>
        </div>
      </nav>

      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '48px 40px' }}>
        {/* Hero Header */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ fontSize: '13px', color: BRAND.accent, fontWeight: 600, letterSpacing: '1px', marginBottom: '8px' }}>WELCOME BACK</div>
          <h1 style={{ fontSize: '40px', margin: 0, fontWeight: 700, letterSpacing: '-1.5px', color: BRAND.primary }}>
            Good morning, {username.split('@')[0]}
          </h1>
          <p style={{ color: BRAND.muted, fontSize: '18px', marginTop: '8px' }}>
            Three limited-allocation draws are currently open. Your merit profile is verified.
          </p>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '48px' }}>
          <div style={{ background: BRAND.card, borderRadius: '16px', padding: '24px', border: '1px solid #EDEAE3' }}>
            <div style={{ color: BRAND.muted, fontSize: '13px' }}>OPEN DRAWS</div>
            <div style={{ fontSize: '42px', fontWeight: 700, marginTop: '4px' }}>3</div>
            <div style={{ color: BRAND.success, fontSize: '14px', marginTop: '8px' }}>● 2 close in 11 days</div>
          </div>
          <div style={{ background: BRAND.card, borderRadius: '16px', padding: '24px', border: '1px solid #EDEAE3' }}>
            <div style={{ color: BRAND.muted, fontSize: '13px' }}>YOUR QUALIFIED ENTRIES</div>
            <div style={{ fontSize: '42px', fontWeight: 700, marginTop: '4px' }}>2</div>
            <div style={{ color: BRAND.muted, fontSize: '14px', marginTop: '8px' }}>Ferrari 812 • Porsche 992 GT3 RS</div>
          </div>
          <div style={{ background: BRAND.card, borderRadius: '16px', padding: '24px', border: '1px solid #EDEAE3' }}>
            <div style={{ color: BRAND.muted, fontSize: '13px' }}>HISTORIC WIN RATE</div>
            <div style={{ fontSize: '42px', fontWeight: 700, marginTop: '4px' }}>14%</div>
            <div style={{ color: BRAND.muted, fontSize: '14px', marginTop: '8px' }}>Industry avg: 4.2%</div>
          </div>
        </div>

        {/* Quick Actions */}
        <h2 style={{ fontSize: '20px', marginBottom: '16px', fontWeight: 600 }}>Start a new application</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          <Link href="/apply" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: BRAND.card, padding: '28px', borderRadius: '16px', border: '1px solid #EDEAE3',
              transition: 'all 0.2s ease', cursor: 'pointer'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '12px' }}>🏎️</div>
              <div style={{ fontWeight: 600, fontSize: '18px', marginBottom: '6px' }}>Submit Encrypted Application</div>
              <div style={{ color: BRAND.muted, fontSize: '14px' }}>Prove ownership + service history anonymously. Only you and the draw contract can ever see it.</div>
              <div style={{ marginTop: '20px', color: BRAND.accent, fontWeight: 600, fontSize: '14px' }}>Apply now →</div>
            </div>
          </Link>

          <Link href="/my-apps" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: BRAND.card, padding: '28px', borderRadius: '16px', border: '1px solid #EDEAE3',
              transition: 'all 0.2s ease', cursor: 'pointer'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '12px' }}>📜</div>
              <div style={{ fontWeight: 600, fontSize: '18px', marginBottom: '6px' }}>Review My Applications</div>
              <div style={{ color: BRAND.muted, fontSize: '14px' }}>View your encrypted submissions and their current status in active draws.</div>
              <div style={{ marginTop: '20px', color: BRAND.accent, fontWeight: 600, fontSize: '14px' }}>View applications →</div>
            </div>
          </Link>

          <Link href="/draws" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: BRAND.card, padding: '28px', borderRadius: '16px', border: '1px solid #EDEAE3',
              transition: 'all 0.2s ease', cursor: 'pointer'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '12px' }}>🎲</div>
              <div style={{ fontWeight: 600, fontSize: '18px', marginBottom: '6px' }}>Watch Live Draws</div>
              <div style={{ color: BRAND.muted, fontSize: '14px' }}>Publicly verifiable random selection. Watch the outcome appear with cryptographic proof.</div>
              <div style={{ marginTop: '20px', color: BRAND.accent, fontWeight: 600, fontSize: '14px' }}>See draws →</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

