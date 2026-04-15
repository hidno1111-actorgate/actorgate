'use client'
// src/app/coach/page.tsx — 선생님 대시보드
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Actor, Log, Profile } from '@/lib/types'

interface ActorWithLogs extends Actor {
  profile: Profile
  logs: Log[]
}

export default function CoachDashboard() {
  const [actors, setActors] = useState<ActorWithLogs[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('actors')
        .select(`
          *,
          profile:profiles(*),
          logs(id, session_number, work_title, session_date, published, tags)
        `)
        .eq('coach_id', user.id)
        .order('created_at', { ascending: false })

      setActors((data as ActorWithLogs[]) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>불러오는 중...</div>

  return (
    <div>
      <nav className="nav">
        <span className="nav-brand">A C T O R G A T E</span>
        <div className="nav-right">
          <Link href="/coach/actors/invite" className="nav-link">배우 초대</Link>
          <Link href="/coach/logs/new" className="btn-primary" style={{ fontSize: '13px', padding: '.4rem 1rem' }}>
            + 새 수업일지
          </Link>
        </div>
      </nav>

      <div className="container-wide">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 300, fontStyle: 'italic', color: 'var(--forest)', marginBottom: '.25rem' }}>
            코치 대시보드
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            담당 배우 {actors.length}명
          </p>
        </div>

        {actors.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ fontSize: '17px', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              아직 담당 배우가 없어요.
            </p>
            <Link href="/coach/actors/invite" className="btn-primary">
              첫 배우 초대하기 →
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {actors.map(actor => {
              const publishedLogs = actor.logs?.filter(l => l.published) ?? []
              const draftLogs = actor.logs?.filter(l => !l.published) ?? []
              return (
                <div key={actor.id} className="card" style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="actor-avatar">
                      {(actor.profile?.name ?? '?')[0]}
                    </div>
                    <div>
                      <div className="actor-name">{actor.profile?.name ?? actor.profile?.email}</div>
                      <div className="actor-work">{actor.current_work ?? '작품 미설정'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1rem' }}>
                    <div style={{ flex: 1, background: 'var(--mint)', borderRadius: '6px', padding: '.6rem .8rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '20px', fontWeight: 300, color: 'var(--forest)' }}>{publishedLogs.length}</div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '.08em' }}>공개 일지</div>
                    </div>
                    <div style={{ flex: 1, background: '#F7F3EC', borderRadius: '6px', padding: '.6rem .8rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '20px', fontWeight: 300, color: 'var(--text-muted)' }}>{draftLogs.length}</div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '.08em' }}>임시저장</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '.5rem' }}>
                    <Link
                      href={`/coach/actors/${actor.id}`}
                      className="btn-ghost"
                      style={{ flex: 1, textAlign: 'center', textDecoration: 'none', fontSize: '13px' }}
                    >
                      수업일지 보기
                    </Link>
                    <Link
                      href={`/coach/logs/new?actor=${actor.id}`}
                      className="btn-primary"
                      style={{ flex: 1, justifyContent: 'center', fontSize: '13px' }}
                    >
                      + 새 일지
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
