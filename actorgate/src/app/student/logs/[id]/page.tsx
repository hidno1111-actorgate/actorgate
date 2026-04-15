'use client'
// src/app/student/logs/[id]/page.tsx — 수업일지 상세 + PDF
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Log } from '@/lib/types'

export default function LogDetailPage() {
  const { id } = useParams()
  const [log, setLog] = useState<Log | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('logs')
        .select('*')
        .eq('id', id)
        .single()
      setLog(data)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>불러오는 중...</div>
  if (!log) return <div style={{ padding: '2rem' }}>일지를 찾을 수 없어요.</div>

  return (
    <div>
      <nav className="nav no-print">
        <Link href="/student" className="nav-brand" style={{ textDecoration: 'none' }}>A C T O R G A T E</Link>
        <span className="nav-actor">{log.work_title}</span>
      </nav>

      <div className="container">
        {/* 헤더 */}
        <Link href="/student" className="back-btn no-print">← 목록으로</Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--forest-mid)' }}>
          <div>
            <div className="badge">{log.session_number}차 수업 · {log.tags?.join(' · ')}</div>
            <div style={{ fontSize: '28px', fontWeight: 300, fontStyle: 'italic', color: 'var(--text-dark)', lineHeight: 1.2 }}>
              {log.work_title}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.5rem' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {new Date(log.session_date).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })}
            </div>
            <button
              className="btn-primary no-print"
              onClick={() => window.print()}
            >
              ↓ PDF 저장
            </button>
          </div>
        </div>

        {/* 추출 대사 */}
        {log.dialogue && (
          <>
            <div className="section-label">추출 대사</div>
            <div
              className="dialogue-card"
              dangerouslySetInnerHTML={{ __html: log.dialogue.replace(/\n/g, '<br>') }}
            />
          </>
        )}

        {/* 오늘 수업에서 발견한 것 */}
        {log.discoveries?.length > 0 && (
          <>
            <div className="section-label">오늘 수업에서 발견한 것</div>
            <div className="card-dark">
              <div style={{ fontSize: '10px', letterSpacing: '.17em', textTransform: 'uppercase', color: '#7AB87A', marginBottom: '1.1rem' }}>
                코칭 노트
              </div>
              {log.discoveries.map((d, i) => (
                <div key={i} style={{ display: 'flex', gap: '.9rem', marginBottom: '1.15rem', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '11px', color: '#5C8C5C', minWidth: '20px', paddingTop: '4px', flexShrink: 0 }}>{d.num}</div>
                  <div style={{ fontSize: '15.5px', color: '#D4E8D4', lineHeight: 1.95, fontWeight: 300 }}>
                    <span dangerouslySetInnerHTML={{ __html: d.content }} />
                    {d.quote && (
                      <div style={{ borderLeft: '2px solid #5C8C5C', paddingLeft: '.9rem', margin: '.7rem 0', fontSize: '14px', color: '#8AC48A', lineHeight: 1.85, fontStyle: 'italic' }}>
                        {d.quote}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 본질의 구조 */}
        {log.book_connections?.length > 0 && (
          <>
            <div className="divider" />
            <div className="section-label">본질의 구조로 읽기</div>
            {log.book_connections.map((b, i) => (
              <div key={i}>
                <div className="pill">{b.chapter}</div>
                <div className="card-green">
                  <div style={{ fontSize: '10px', letterSpacing: '.15em', textTransform: 'uppercase', color: '#2A5A2A', marginBottom: '.85rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <span style={{ background: 'var(--forest-mid)', color: '#EAF4EA', fontSize: '9.5px', padding: '2px 8px', borderRadius: '2px' }}>{b.tag}</span>
                    {b.subtitle}
                  </div>
                  <div style={{ fontSize: '15px', color: '#1E3A1E', lineHeight: 2 }}>
                    {b.book_quote && (
                      <div style={{ borderLeft: '2px solid var(--forest-mid)', paddingLeft: '1rem', margin: '.9rem 0', fontStyle: 'italic', fontSize: '14.5px', color: '#3A5A3A', lineHeight: 1.9 }}>
                        {b.book_quote}
                      </div>
                    )}
                    <span dangerouslySetInnerHTML={{ __html: b.content }} />
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* 훈련 제안 */}
        {log.trainings?.length > 0 && (
          <>
            <div className="divider" />
            <div className="section-label">다음 수업을 위한 훈련 제안</div>
            {log.trainings.map((t, i) => (
              <div key={i} className="card-light">
                <div style={{ fontSize: '10px', letterSpacing: '.15em', textTransform: 'uppercase', color: '#2A5A2A', marginBottom: '.9rem' }}>{t.title}</div>
                {t.steps.map((s, j) => (
                  <div key={j} style={{ display: 'flex', gap: '.6rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'inline-flex', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--forest-mid)', color: '#EAF4EA', fontSize: '11px', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>{j + 1}</div>
                    <div style={{ fontSize: '15px', color: '#1E3A1E', lineHeight: 1.95 }}>
                      <span dangerouslySetInnerHTML={{ __html: s.content }} />
                      {s.check && (
                        <div style={{ fontSize: '12px', color: '#5A7A5A', marginTop: '.4rem', padding: '.3rem .7rem', background: 'var(--mint)', borderRadius: '4px', display: 'inline-block' }}>
                          ✓ {s.check}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </>
        )}

        {/* 다음 수업 예고 */}
        {log.next_preview && (
          <>
            <div className="divider" />
            <div className="card-gold">
              <div style={{ fontSize: '10px', letterSpacing: '.17em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1.1rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
                다음 수업 예고 — {log.next_preview.title}
              </div>
              {log.next_preview.items?.map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '.9rem', marginBottom: '1.15rem', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '11px', color: 'var(--gold-dark)', minWidth: '20px' }}>◇</div>
                  <div style={{ fontSize: '15.5px', color: '#E8D4A8', lineHeight: 1.95, fontWeight: 300 }}>
                    <span dangerouslySetInnerHTML={{ __html: item.content }} />
                    {item.tip && (
                      <div style={{ fontSize: '12px', color: 'var(--gold-dark)', marginTop: '.4rem', padding: '.3rem .7rem', background: '#1A0E00', borderRadius: '4px', display: 'inline-block' }}>
                        ◦ {item.tip}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {log.next_preview.questions && (
                <div style={{ background: '#1A0E00', borderRadius: '6px', padding: '.75rem 1rem', margin: '.7rem 0' }}>
                  <div style={{ fontSize: '9px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--gold-dark)', marginBottom: '.4rem' }}>
                    스스로 탐구해볼 질문들
                  </div>
                  <div style={{ fontSize: '14px', color: '#D4BC8A', lineHeight: 1.85, fontStyle: 'italic' }}>
                    {log.next_preview.questions.map((q, i) => (
                      <div key={i} style={{ marginBottom: i < log.next_preview!.questions!.length - 1 ? '.75rem' : 0 }}>
                        {i + 1}. {q}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* 배우에게 보내는 메모 */}
        {log.memo && (
          <div className="memo-card">
            <div style={{ fontSize: '16px', color: '#3A2A1A', lineHeight: 2.1, fontStyle: 'italic' }}>
              재현에게.<br /><br />
              <span dangerouslySetInnerHTML={{ __html: log.memo.replace(/\n/g, '<br>') }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
