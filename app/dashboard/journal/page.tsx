'use client'

import { useState, useEffect } from 'react'
import { getJournals, saveJournal, deleteJournal } from '@/lib/db'

// ════════════════════════════════════════════
// 타입
// ════════════════════════════════════════════

type Journal = {
  id: string
  entry_date: string
  study_range: string | null
  content: string
  created_at: string
  updated_at: string
}

// ════════════════════════════════════════════
// 메인 페이지
// ════════════════════════════════════════════

export default function JournalPage() {
  const [journals, setJournals]     = useState<Journal[]>([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [editingJournal, setEditingJournal] = useState<Journal | null>(null)

  const load = async () => {
    try {
      const data = await getJournals()
      setJournals(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSave = async (payload: { entryDate: string; studyRange: string; content: string }) => {
    await saveJournal({
      id: editingJournal?.id,
      entryDate: payload.entryDate,
      studyRange: payload.studyRange,
      content: payload.content,
    })
    await load()
    setShowForm(false)
    setEditingJournal(null)
  }

  const handleEdit = (journal: Journal) => {
    setEditingJournal(journal)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 일지를 삭제할까요?')) return
    await deleteJournal(id)
    setJournals(prev => prev.filter(j => j.id !== id))
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingJournal(null)
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '80px' }}>
      <p style={{ fontSize: '14px', color: '#9B8878' }}>불러오는 중...</p>
    </div>
  )

  return (
    <div>
      {/* ── 헤더 ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '36px', fontWeight: 600,
            color: '#2C1810', margin: '0 0 4px',
          }}>
            연구 일지
          </h2>
          <p style={{ fontSize: '13px', color: '#9B8878', margin: 0 }}>
            {journals.length > 0 ? `${journals.length}개의 기록` : '아직 기록이 없어요'}
          </p>
        </div>
        <button
          onClick={() => { setEditingJournal(null); setShowForm(true) }}
          style={styles.primaryButton}
        >
          + 새 일지 쓰기
        </button>
      </div>

      {/* ── 목록 ── */}
      {journals.length === 0 ? (
        <EmptyState onAdd={() => setShowForm(true)} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {journals.map(journal => (
            <JournalCard
              key={journal.id}
              journal={journal}
              onEdit={() => handleEdit(journal)}
              onDelete={() => handleDelete(journal.id)}
            />
          ))}
        </div>
      )}

      {/* ── 작성/수정 모달 ── */}
      {showForm && (
        <JournalModal
          journal={editingJournal}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}
    </div>
  )
}

// ════════════════════════════════════════════
// 일지 카드
// ════════════════════════════════════════════

function JournalCard({ journal, onEdit, onDelete }: {
  journal: Journal
  onEdit: () => void
  onDelete: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered]   = useState(false)

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-')
    const days = ['일', '월', '화', '수', '목', '금', '토']
    const day = new Date(dateStr).getDay()
    return { full: `${y}년 ${m}월 ${d}일`, day: days[day] }
  }

  const { full, day } = formatDate(journal.entry_date)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE8DF',
        borderRadius: '16px',
        overflow: 'hidden',
        transition: 'box-shadow 0.15s',
        boxShadow: hovered ? '0 2px 12px rgba(44,24,16,0.07)' : 'none',
      }}
    >
      {/* 카드 헤더 (항상 표시) */}
      <div
        onClick={() => setExpanded(prev => !prev)}
        style={{
          padding: '20px 24px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '16px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* 날짜 */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '6px' }}>
            <span style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '20px', fontWeight: 600, color: '#2C1810',
            }}>
              {full}
            </span>
            <span style={{ fontSize: '12px', color: '#C8860A', fontWeight: 500 }}>
              {day}요일
            </span>
          </div>

          {/* 공부 범위 */}
          {journal.study_range && (
            <p style={{
              fontSize: '13px', color: '#9B8878',
              margin: '0 0 6px',
              display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              <span>📖</span> {journal.study_range}
            </p>
          )}

          {/* 내용 미리보기 (접힌 상태) */}
          {!expanded && (
            <p style={{
              fontSize: '14px', color: '#6B5744', margin: 0,
              lineHeight: 1.6, overflow: 'hidden',
              textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {journal.content}
            </p>
          )}
        </div>

        {/* 펼치기 화살표 */}
        <span style={{
          fontSize: '12px', color: '#9B8878', flexShrink: 0,
          transition: 'transform 0.2s',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          display: 'inline-block', marginTop: '4px',
        }}>
          ▼
        </span>
      </div>

      {/* 펼쳐진 내용 */}
      {expanded && (
        <div style={{
          padding: '0 24px 20px',
          borderTop: '1px solid #F5F0E8',
          animation: 'fadeUp 0.2s ease-out',
        }}>
          <p style={{
            fontSize: '15px', lineHeight: 1.9,
            color: '#3D2B1F', margin: '16px 0 20px',
            whiteSpace: 'pre-wrap',
          }}>
            {journal.content}
          </p>

          {/* 수정/삭제 버튼 */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              onClick={(e) => { e.stopPropagation(); onEdit() }}
              style={styles.secondaryButton}
            >
              ✏️ 수정
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              style={{ ...styles.secondaryButton, color: '#C0785A', borderColor: '#F0D0C0' }}
            >
              🗑 삭제
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

// ════════════════════════════════════════════
// 작성 / 수정 모달
// ════════════════════════════════════════════

function JournalModal({ journal, onSave, onClose }: {
  journal: Journal | null
  onSave: (data: { entryDate: string; studyRange: string; content: string }) => Promise<void>
  onClose: () => void
}) {
  const today = new Date().toISOString().split('T')[0]

  const [entryDate, setEntryDate]     = useState(journal?.entry_date ?? today)
  const [studyRange, setStudyRange]   = useState(journal?.study_range ?? '')
  const [content, setContent]         = useState(journal?.content ?? '')
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState('')

  const handleSave = async () => {
    if (!content.trim()) return setError('내용을 입력해주세요.')
    setSaving(true)
    setError('')
    try {
      await onSave({ entryDate, studyRange: studyRange.trim(), content: content.trim() })
    } catch (e: any) {
      setError(e.message)
      setSaving(false)
    }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(44, 24, 16, 0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, padding: '20px',
      }}
    >
      <div style={{
        backgroundColor: '#FFFFFF', borderRadius: '20px',
        width: '100%', maxWidth: '560px', padding: '32px',
        boxShadow: '0 20px 60px rgba(44,24,16,0.15)',
        animation: 'fadeUp 0.25s ease-out',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        {/* 헤더 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '26px', fontWeight: 600, color: '#2C1810', margin: 0,
          }}>
            {journal ? '일지 수정' : '새 일지'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9B8878' }}>
            ✕
          </button>
        </div>

        {/* 날짜 */}
        <label style={styles.label}>날짜</label>
        <input
          type="date"
          value={entryDate}
          onChange={e => setEntryDate(e.target.value)}
          style={{ ...styles.input, marginBottom: '14px' }}
        />

        {/* 공부 범위 */}
        <label style={styles.label}>공부 범위 (선택)</label>
        <input
          type="text"
          value={studyRange}
          onChange={e => setStudyRange(e.target.value)}
          placeholder="예: 마태복음 5-7장, 시편 103편"
          style={{ ...styles.input, marginBottom: '14px' }}
        />

        {/* 내용 */}
        <label style={styles.label}>내용</label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="오늘 공부하면서 느낀 점, 깨달은 것, 기억하고 싶은 것을 자유롭게 적어보세요"
          rows={8}
          style={{ ...styles.input, resize: 'vertical', lineHeight: 1.8 }}
        />

        {error && <p style={{ color: '#B94040', fontSize: '12px', margin: '8px 0 0' }}>{error}</p>}

        {/* 버튼 */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={styles.secondaryButton}>취소</button>
          <button onClick={handleSave} disabled={saving} style={styles.primaryButton}>
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

// ════════════════════════════════════════════
// 빈 상태
// ════════════════════════════════════════════

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
      <p style={{
        fontFamily: 'var(--font-cormorant)',
        fontSize: '22px', color: '#2C1810', margin: '0 0 8px',
      }}>
        아직 기록이 없어요
      </p>
      <p style={{ fontSize: '14px', color: '#9B8878', margin: '0 0 24px' }}>
        오늘 공부한 내용을 기록해보세요
      </p>
      <button onClick={onAdd} style={styles.primaryButton}>
        + 첫 일지 쓰기
      </button>
    </div>
  )
}

// ════════════════════════════════════════════
// 공통 스타일
// ════════════════════════════════════════════

const styles = {
  label: {
    display: 'block', fontSize: '12px', fontWeight: 500,
    color: '#9B8878', marginBottom: '6px', letterSpacing: '0.3px',
  } as React.CSSProperties,

  input: {
    width: '100%', padding: '11px 14px', borderRadius: '10px',
    border: '1.5px solid #EDE8DF', backgroundColor: '#FDFAF5',
    fontSize: '14px', fontFamily: 'var(--font-dm-sans)',
    color: '#2C1810', outline: 'none', boxSizing: 'border-box',
  } as React.CSSProperties,

  primaryButton: {
    padding: '10px 22px', borderRadius: '10px', border: 'none',
    backgroundColor: '#C8860A', color: '#FFF',
    fontSize: '14px', fontFamily: 'var(--font-dm-sans)',
    fontWeight: 500, cursor: 'pointer',
  } as React.CSSProperties,

  secondaryButton: {
    padding: '10px 22px', borderRadius: '10px',
    border: '1px solid #EDE8DF', backgroundColor: 'transparent',
    color: '#9B8878', fontSize: '14px',
    fontFamily: 'var(--font-dm-sans)', cursor: 'pointer',
  } as React.CSSProperties,
}