'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback } from 'react'
import Link from 'next/link'

const BRAND = {
  primary: '#0A0A0A',
  accent: '#C5A26F',
  bg: '#FAF8F5',
  card: '#FFFFFF',
  muted: '#6B6B6B',
}

export default function ApplyPage() {
  const { doEncrypt } = useTideCloak()
  const [form, setForm] = useState({
    chassis: '',
    model: '',
    yearsOwned: '',
    serviceRecords: '',
    noFlips: '',
    notes: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [encryptedBlob, setEncryptedBlob] = useState('')

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = JSON.stringify(form)
      // Encrypt under self-identity — server can never read the qualifications
      const [ct] = await doEncrypt([{ data: payload, tags: ['message'] }])
      
      // In real app this would POST to /api/apply with the ciphertext
      localStorage.setItem('aether-application', ct)
      
      setEncryptedBlob(ct.substring(0, 120) + '...')
      setSuccess(true)
    } catch (err: any) {
      alert('Encryption failed: ' + (err.message || err))
    } finally {
      setSubmitting(false)
    }
  }, [form, doEncrypt])

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: BRAND.bg, padding: '60px 20px', fontFamily: 'system-ui' }}>
        <div style={{ maxWidth: '620px', margin: '0 auto', background: BRAND.card, borderRadius: '20px', padding: '48px', textAlign: 'center', boxShadow: '0 10px 40px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔒</div>
          <h1 style={{ fontSize: '32px', margin: '0 0 12px' }}>Application sealed</h1>
          <p style={{ color: BRAND.muted, fontSize: '17px', lineHeight: 1.6 }}>
            Your qualifications have been encrypted under your TideCloak identity.<br />The allocation server cannot read them until the draw executes.
          </p>
          <div style={{ background: '#F4F2ED', padding: '16px', borderRadius: '10px', margin: '32px 0', fontSize: '13px', fontFamily: 'monospace', color: BRAND.muted, wordBreak: 'break-all' }}>
            {encryptedBlob}
          </div>
          <p style={{ fontSize: '14px', color: BRAND.success || '#0A7C3D' }}>✓ Stored. You will be notified when the draw closes.</p>
          <Link href="/my-apps" style={{ display: 'inline-block', marginTop: '24px', background: BRAND.primary, color: '#fff', padding: '14px 36px', borderRadius: '10px', textDecoration: 'none', fontWeight: 600 }}>
            View My Applications →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: BRAND.bg, fontFamily: 'system-ui' }}>
      <nav style={{ padding: '20px 40px', borderBottom: '1px solid #E5E2DB', background: '#fff' }}>
        <Link href="/home" style={{ color: BRAND.muted, textDecoration: 'none' }}>← Back to dashboard</Link>
      </nav>

      <div style={{ maxWidth: '680px', margin: '40px auto', padding: '0 20px' }}>
        <h1 style={{ fontSize: '36px', marginBottom: '8px', fontWeight: 700 }}>Submit Encrypted Application</h1>
        <p style={{ color: BRAND.muted, fontSize: '17px' }}>
          All fields are encrypted client-side with TideCloak before leaving your browser. No dealer or factory employee can ever see your identity or history until results are published.
        </p>

        <form onSubmit={handleSubmit} style={{ marginTop: '40px' }}>
          <div style={{ display: 'grid', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>CHASSIS / VIN OF CURRENT HYPERCAR</label>
              <input name="chassis" required value={form.chassis} onChange={e => setForm({ ...form, chassis: e.target.value })} placeholder="ZFF80AMA4J0234567" style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>MODEL &amp; YEAR</label>
              <input name="model" required value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="Ferrari 812 GTS" style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>YEARS OWNED</label>
                <input name="yearsOwned" required value={form.yearsOwned} onChange={e => setForm({ ...form, yearsOwned: e.target.value })} placeholder="4" style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>SERVICE HISTORY SUMMARY</label>
                <input name="serviceRecords" required value={form.serviceRecords} onChange={e => setForm({ ...form, serviceRecords: e.target.value })} placeholder="28 services at authorized centers" style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>NO FLIPS ATTESTATION</label>
              <textarea name="noFlips" required value={form.noFlips} onChange={e => setForm({ ...form, noFlips: e.target.value })} placeholder="I have never sold an allocation slot or flipped a vehicle" rows={2} style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px', resize: 'vertical' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: BRAND.muted }}>ADDITIONAL NOTES (OPTIONAL)</label>
              <textarea name="notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Primary daily driver. Always garaged." rows={3} style={{ width: '100%', padding: '14px 18px', borderRadius: '10px', border: '1px solid #D8D4CB', fontSize: '15px', resize: 'vertical' }} />
            </div>
          </div>

          <button type="submit" disabled={submitting} style={{
            marginTop: '40px', background: BRAND.primary, color: '#fff', border: 'none',
            padding: '18px 48px', fontSize: '17px', fontWeight: 600, borderRadius: '12px', cursor: submitting ? 'wait' : 'pointer', width: '100%'
          }}>
            {submitting ? 'Encrypting & Sealing…' : 'Encrypt & Submit Application'}
          </button>
          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: BRAND.muted }}>
            Your data is encrypted with TideCloak before transmission. The factory never sees who applied.
          </p>
        </form>
      </div>
    </div>
  )
}
