'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const BRAND = {
  primary: '#0A0A0A',
  accent: '#C5A26F',
  bg: '#FAF8F5',
  card: '#FFFFFF',
  muted: '#6B6B6B',
}

export default function MyAppsPage() {
  const { doDecrypt } = useTideCloak()
  const [application, setApplication] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const ct = localStorage.getItem('aether-application')
      if (ct) {
        try {
          const res = await doDecrypt([{ encrypted: ct, tags: ['message'] }])
          if (res && res.length > 0) {
            setApplication(JSON.parse(String(res[0])))
          }
        } catch (e) {
          console.error(e)
        }
      }
      setLoading(false)
    }
    load()
  }, [doDecrypt])

  return (
    <div style={{ minHeight: '100vh', background: BRAND.bg, fontFamily: 'system-ui' }}>
      <nav style={{ padding: '20px 40px', borderBottom: '1px solid #E5E2DB', background: '#fff' }}>
        <Link href="/home" style={{ color: BRAND.muted, textDecoration: 'none' }}>← Dashboard</Link>
      </nav>

      <div style={{ maxWidth: '760px', margin: '48px auto', padding: '0 20px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '8px' }}>My Applications</h1>
        <p style={{ color: BRAND.muted }}>Only you can decrypt these records.</p>

        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: BRAND.muted }}>Decrypting…</div>
        ) : application ? (
          <div style={{ background: BRAND.card, borderRadius: '16px', padding: '40px', marginTop: '32px', border: '1px solid #EDEAE3' }}>
            <div style={{ display: 'inline-block', background: '#E8F5E9', color: '#0A7C3D', fontSize: '12px', padding: '4px 12px', borderRadius: '999px', marginBottom: '24px' }}>SUBMITTED • ENCRYPTED</div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>CHASSIS</span><div style={{ fontSize: '18px', fontWeight: 600 }}>{application.chassis}</div></div>
              <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>MODEL</span><div style={{ fontSize: '18px', fontWeight: 600 }}>{application.model}</div></div>
              <div style={{ display: 'flex', gap: '60px' }}>
                <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>YEARS OWNED</span><div style={{ fontSize: '22px', fontWeight: 700 }}>{application.yearsOwned}</div></div>
                <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>SERVICE RECORDS</span><div style={{ fontSize: '15px' }}>{application.serviceRecords}</div></div>
              </div>
              <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>NO-FLIP ATTESTATION</span><div style={{ marginTop: '4px' }}>{application.noFlips}</div></div>
              {application.notes && <div><span style={{ color: BRAND.muted, fontSize: '12px' }}>NOTES</span><div>{application.notes}</div></div>}
            </div>
          </div>
        ) : (
          <div style={{ background: BRAND.card, padding: '60px 40px', borderRadius: '16px', textAlign: 'center', marginTop: '40px' }}>
            <div style={{ fontSize: '42px', marginBottom: '16px' }}>📭</div>
            <div style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>No applications yet</div>
            <p style={{ color: BRAND.muted }}>Submit your first encrypted qualification to participate in upcoming draws.</p>
            <Link href="/apply" style={{ display: 'inline-block', marginTop: '24px', background: BRAND.primary, color: 'white', padding: '14px 36px', borderRadius: '10px', textDecoration: 'none' }}>Start Application</Link>
          </div>
        )}
      </div>
    </div>
  )
}
