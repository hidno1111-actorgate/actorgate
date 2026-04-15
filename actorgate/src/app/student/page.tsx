'use client'
// src/app/student/page.tsx — 배우 대시보드
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Log } from '@/lib/types'

export default function StudentDashboard() {
  const [logs, setLogs] = useState<Log[]>([])
  const [actorName, setActorName] = useState('')
  const [currentWork, setCurrentWork] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // 배우 정보 조회
      const { data: actor } = await supabase
        .from('actors')
        .select('*, profile:profiles(name, email)')
        .eq('profile_id', user.id)
        .single()

      if (actor) {
        setActorName(actor.profile?.name ?? actor.profile?.email ?? '')
        setCurrentWork(actor.current_work ?? '')

        // 공개된 수업일지만 조회
        const { data: logData } = await supabase
          .from('logs')
          .select('*')
          .eq('actor_id', actor.id)
          .eq('published', true)
          .order('session_number', { ascending: false })

        setLogs(logData ?? [])
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>불러오는 중...</div>

  const pct = Math.min(Math.round((logs.length / 10) * 100), 100)

  return (
    <div>
      <nav className="nav">
        <span className="nav-brand">A C T O R G A T E</span>
        <span className="nav-actor">{actorName} · {currentWork}</span>
      </nav>

      <div className="hero">
        <span className="hero-tag">수업일지</span>
        <h1 className="hero-title">{currentWork || '파반느'}</h1>
        <div className="hero-actor">{actorName}</div>
        <div className="hero-work">ACTORGATE COACHING LOG</div>
      </div>

      <div className="container">
        <div className="progress-bar-wrap">
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
              수업 진행 현황
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="progress-count">
            {logs.length} <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>회차</span>
          </div>
        </div>

        <div className="section-label">수업일지 목록</div>

        {logs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <p style={{ fontSize: '16px', color: 'var(--text-muted)' }}>
              아직 공개된 수업일지가 없어요.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {logs.map(log => (
              <Link
                key={log.id}
                href={`/student/logs/${log.id}`}
                className="log-card"
              >
                <div className="log-num">{log.session_number}</div>
                <div className="log-info">
                  <div className="log-title">{log.session_number}차 수업 — {log.work_title}</div>
                  <div className="log-date">
                    {new Date(log.session_date).toLocaleDateString('ko-KR', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </div>
                  <div className="log-tags">
                    {log.tags?.map((tag, i) => (
                      <span key={i} className="log-tag">{tag}</span>
                    ))}
                  </div>
                </div>
                <div style={{ color: '#B0CEB0', fontSize: '18px' }}>›</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
