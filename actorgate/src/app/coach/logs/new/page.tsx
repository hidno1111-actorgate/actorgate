'use client'
// src/app/coach/logs/new/page.tsx — 수업일지 작성
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Actor, Profile } from '@/lib/types'

interface ActorWithProfile extends Actor { profile: Profile }

export default function NewLogPage() {
  const router = useRouter()
  const params = useSearchParams()
  const supabase = createClient()

  const [actors, setActors] = useState<ActorWithProfile[]>([])
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    actor_id: params.get('actor') ?? '',
    session_number: '',
    work_title: '',
    session_date: new Date().toISOString().split('T')[0],
    tags: '',
    dialogue: '',
    memo: '',
    published: false,
  })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('actors')
        .select('*, profile:profiles(*)')
        .eq('coach_id', user.id)
      setActors((data as ActorWithProfile[]) ?? [])
    }
    load()
  }, [])

  function set(key: string, val: string | boolean) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  async function handleSave(publish: boolean) {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      actor_id: form.actor_id,
      coach_id: user.id,
      session_number: parseInt(form.session_number),
      work_title: form.work_title,
      session_date: form.session_date,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      dialogue: form.dialogue,
      memo: form.memo,
      discoveries: [],
      book_connections: [],
      trainings: [],
      next_preview: null,
      published: publish,
    }

    const { data, error } = await supabase.from('logs').insert(payload).select().single()
    setSaving(false)
    if (!error && data) {
      router.push(`/coach/logs/${data.id}/edit`)
    }
  }

  return (
    <div>
      <nav className="nav">
        <Link href="/coach" className="nav-brand" style={{ textDecoration: 'none' }}>A C T O R G A T E</Link>
      </nav>

      <div className="container">
        <Link href="/coach" className="back-btn">← 대시보드로</Link>
        <h1 style={{ fontSize: '26px', fontWeight: 300, fontStyle: 'italic', color: 'var(--forest)', marginBottom: '2rem' }}>
          새 수업일지
        </h1>

        {/* 기본 정보 */}
        <div className="card" style={{ marginBottom: '1.25rem', padding: '1.5rem' }}>
          <div className="section-label" style={{ marginTop: 0 }}>기본 정보</div>

          <div className="form-group">
            <label className="form-label">배우 선택</label>
            <select className="form-input" value={form.actor_id} onChange={e => set('actor_id', e.target.value)}>
              <option value="">배우를 선택하세요</option>
              {actors.map(a => (
                <option key={a.id} value={a.id}>{a.profile?.name ?? a.profile?.email}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">차수 (1차, 2차...)</label>
              <input className="form-input" type="number" min="1" placeholder="1" value={form.session_number} onChange={e => set('session_number', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">수업 날짜</label>
              <input className="form-input" type="date" value={form.session_date} onChange={e => set('session_date', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">작품 제목</label>
            <input className="form-input" placeholder="파반느" value={form.work_title} onChange={e => set('work_title', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">태그 (쉼표로 구분)</label>
            <input className="form-input" placeholder="대사 추출, 화법, 관객 속도" value={form.tags} onChange={e => set('tags', e.target.value)} />
          </div>
        </div>

        {/* 추출 대사 */}
        <div className="card" style={{ marginBottom: '1.25rem', padding: '1.5rem' }}>
          <div className="section-label" style={{ marginTop: 0 }}>추출 대사</div>
          <textarea
            className="form-input form-textarea"
            placeholder="수업에서 다룬 핵심 대사를 입력하세요..."
            rows={6}
            value={form.dialogue}
            onChange={e => set('dialogue', e.target.value)}
          />
        </div>

        {/* 배우에게 보내는 메모 */}
        <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
          <div className="section-label" style={{ marginTop: 0 }}>배우에게 보내는 메모</div>
          <textarea
            className="form-input form-textarea"
            placeholder="재현에게.&#10;&#10;오늘 수업에서..."
            rows={5}
            value={form.memo}
            onChange={e => set('memo', e.target.value)}
          />
        </div>

        <div style={{ background: 'var(--mint)', border: '.5px solid var(--mint-border)', borderRadius: '8px', padding: '1rem 1.25rem', marginBottom: '1.5rem', fontSize: '14px', color: '#2A4A2A', lineHeight: 1.8 }}>
          💡 기본 정보와 대사를 저장한 뒤, 수업에서 발견한 것 · 본질의 구조 연결 · 훈련 제안은<br />
          수정 페이지에서 상세하게 입력할 수 있어요.
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            className="btn-ghost"
            onClick={() => handleSave(false)}
            disabled={saving || !form.actor_id}
          >
            임시저장
          </button>
          <button
            className="btn-primary"
            onClick={() => handleSave(true)}
            disabled={saving || !form.actor_id}
          >
            {saving ? '저장 중...' : '저장하고 배우에게 공개 →'}
          </button>
        </div>
      </div>
    </div>
  )
}
