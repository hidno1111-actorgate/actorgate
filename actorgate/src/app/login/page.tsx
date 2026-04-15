'use client'
// src/app/login/page.tsx
import { useState } from 'react'
import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
    })
    if (!error) setSent(true)
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="nav">
        <span className="nav-brand">A C T O R G A T E</span>
      </nav>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>

          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ fontSize: '10px', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.75rem' }}>
              수업일지 플랫폼
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: 300, fontStyle: 'italic', color: 'var(--forest)', lineHeight: 1.2 }}>
              Actorgate
            </h1>
          </div>

          {sent ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '28px', marginBottom: '1rem' }}>✉️</div>
              <p style={{ fontSize: '17px', color: 'var(--text-dark)', lineHeight: 1.8, marginBottom: '.75rem' }}>
                <strong>{email}</strong>로<br />로그인 링크를 보냈어요.
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                이메일에서 링크를 클릭하면 바로 로그인됩니다.
              </p>
            </div>
          ) : (
            <div className="card" style={{ padding: '1.75rem' }}>
              <p style={{ fontSize: '15px', color: 'var(--text-mid)', marginBottom: '1.5rem', lineHeight: 1.8 }}>
                이메일을 입력하면 로그인 링크를 보내드려요.<br />
                비밀번호가 필요 없어요.
              </p>
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label">이메일</label>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '.5rem' }}
                  disabled={loading}
                >
                  {loading ? '전송 중...' : '로그인 링크 받기 →'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
