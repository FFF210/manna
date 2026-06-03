'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import {
  getVerseById, getNotes, addNote, updateNote, deleteNote,
  getReference, type Verse, type Translation,
} from '@/lib/db'

// ════════════════════════════════════════════
// 타입
// ════════════════════════════════════════════

type Note = {
  id: string
  content: string
  created_at: string
  updated_at: string
}

type Card = {
  id: string
  direction: string
  ease_factor: number
  interval_days: number
  repetitions: number
  next_review_date: string
  last_reviewed_at: string | null
}

type VerseDetail = Verse & { cards: Card[] }

// ════════════════════════════════════════════
// 메인 페이지
// ════════════════════════════════════════════

export default function VerseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [verse, setVerse]   = useState<VerseDetail | null>(null)
  const [notes, setNotes]   = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [activeLang, setActiveLang] = useState<'ko' | 'en' | 'zh'>('ko')

  useEffect(() => {
    Promise.all([getVerseById(id), getNotes(id)])
      .then(([v, n]) => {
        setVerse(v)
        setNotes(n)
        // 있는 언어 중 첫 번째를 기본 탭으로
        const firstLang = v?.verse_translations?.[0]?.language ?? 'ko'
        setActiveLang(firstLang as 'ko' | 'en' | 'zh')
      })
      .catch(() => router.push('/dashboard/verses'))
      .finally(() => setLoading(false))
  }, [id, router])

  const handleAddNote  = async (content: string) => {
    const note = await addNote(id, content)
    setNotes(prev => [note, ...prev])
  }
  const handleUpdateNote = async (noteId: string, content: string) => {
    await updateNote(noteId, content)
    setNotes(prev => prev.map(n => n.id === noteId ? { ...n, content } : n))
  }
  const handleDeleteNote = async (noteId: string) => {
    await deleteNote(noteId)
    setNotes(prev => prev.filter(n => n.id !== noteId))
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '80px' }}>
      <p style={{ color: '#9B8878', fontSize: '14px' }}>불러오는 중...</p>
    </div>
  )

  if (!verse) return null

  const translations = verse.verse_translations ?? []
  const availableLangs = translations.map(t => t.language) as ('ko' | 'en' | 'zh')[]
  const currentText = translations.find(t => t.language === activeLang)?.text
    ?? translations[0]?.text ?? ''
  const reference = getReference(verse)

  // SM-2 통계 (방향별 카드 중 ref_to_text 기준)
  const mainCard = verse.cards?.find((c: Card) => c.direction === 'ref_to_text') ?? verse.cards?.[0]
  const nextReview = mainCard?.next_review_date
  const isOverdue = nextReview && nextReview <= new Date().toISOString().split('T')[0]

  return (
    <div style={{ maxWidth: '680px' }}>

      {/* 뒤로 가기 */}
      <button
        onClick={() => router.push('/dashboard/verses')}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: '14px', color: '#9B8878', padding: '0 0 24px',
          display: 'flex', alignItems: 'center', gap: '6px',
          fontFamily: 'var(--font-dm-sans)',
        }}
      >
        ← 성구 목록
      </button>

      {/* ── 성구 카드 ── */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE8DF',
        borderRadius: '20px',
        padding: '36px 40px',
        marginBottom: '24px',
      }}>
        {/* 참조 */}
        <h2 style={{
          fontFamily: 'var(--font-cormorant)',
          fontSize: '36px', fontWeight: 600,
          color: '#2C1810', margin: '0 0 4px',
        }}>
          {reference}
        </h2>

        {/* 즐겨찾기 표시 */}
        {verse.is_favorite && (
          <span style={{ fontSize: '13px', color: '#C8860A', display: 'block', marginBottom: '20px' }}>
            ⭐ 즐겨찾기
          </span>
        )}

        {/* 언어 탭 */}
        {availableLangs.length > 1 && (
          <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', marginTop: '20px' }}>
            {availableLangs.map(lang => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                style={{
                  padding: '5px 14px', borderRadius: '20px', border: 'none',
                  cursor: 'pointer', fontSize: '12px',
                  fontFamily: 'var(--font-dm-sans)',
                  backgroundColor: activeLang === lang ? '#2C1810' : '#F5F0E8',
                  color: activeLang === lang ? '#FFF' : '#9B8878',
                }}
              >
                {{ ko: '한국어', en: 'English', zh: '中文' }[lang]}
              </button>
            ))}
          </div>
        )}

        {/* 본문 */}
        <p style={{
          fontSize: '17px', lineHeight: 1.9,
          color: '#3D2B1F', margin: '16px 0 0',
          whiteSpace: 'pre-wrap',
        }}>
          {currentText}
        </p>
      </div>

      {/* ── SM-2 통계 ── */}
      {mainCard && (
        <div style={{
          display: 'flex', gap: '12px', marginBottom: '32px',
        }}>
          {[
            {
              label: '다음 복습',
              value: isOverdue ? '오늘' : nextReview ?? '-',
              highlight: !!isOverdue,
            },
            { label: '복습 횟수', value: `${mainCard.repetitions}회` },
            { label: '다음까지', value: `${mainCard.interval_days}일` },
          ].map(stat => (
            <div key={stat.label} style={{
              flex: 1, padding: '14px 16px',
              backgroundColor: '#FFFFFF',
              border: `1px solid ${stat.highlight ? '#C8860A' : '#EDE8DF'}`,
              borderRadius: '12px', textAlign: 'center',
            }}>
              <p style={{ fontSize: '11px', color: '#9B8878', margin: '0 0 4px' }}>
                {stat.label}
              </p>
              <p style={{
                fontSize: '15px', fontWeight: 600, margin: 0,
                color: stat.highlight ? '#C8860A' : '#2C1810',
              }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── 메모 섹션 ── */}
      <div>
        <h3 style={{
          fontFamily: 'var(--font-cormorant)',
          fontSize: '24px', fontWeight: 600,
          color: '#2C1810', margin: '0 0 16px',
        }}>
          메모
        </h3>

        <AddNoteForm onAdd={handleAddNote} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
          {notes.length === 0 ? (
            <p style={{ fontSize: '14px', color: '#9B8878', textAlign: 'center', padding: '24px 0' }}>
              아직 메모가 없어요. 이 성구에 대한 생각을 남겨보세요.
            </p>
          ) : (
            notes.map(note => (
              <NoteItem
                key={note.id}
                note={note}
                onUpdate={handleUpdateNote}
                onDelete={handleDeleteNote}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════
// 메모 추가 폼
// ════════════════════════════════════════════

function AddNoteForm({ onAdd }: { onAdd: (content: string) => Promise<void> }) {
  const [content, setContent] = useState('')
  const [saving, setSaving]   = useState(false)

  const handleSubmit = async () => {
    if (!content.trim()) return
    setSaving(true)
    try {
      await onAdd(content.trim())
      setContent('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      border: '1px solid #EDE8DF',
      borderRadius: '14px',
      padding: '16px',
    }}>
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="이 성구에 대한 메모를 남겨요 (원어 의미, 묵상, 질문 등)"
        rows={3}
        style={{
          width: '100%', border: 'none', outline: 'none', resize: 'none',
          fontSize: '14px', lineHeight: 1.7, color: '#2C1810',
          fontFamily: 'var(--font-dm-sans)', backgroundColor: 'transparent',
          boxSizing: 'border-box',
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
        <button
          onClick={handleSubmit}
          disabled={!content.trim() || saving}
          style={{
            padding: '8px 18px', borderRadius: '8px', border: 'none',
            backgroundColor: content.trim() ? '#C8860A' : '#EDE8DF',
            color: content.trim() ? '#FFF' : '#9B8878',
            fontSize: '13px', fontWeight: 500, cursor: content.trim() ? 'pointer' : 'default',
            fontFamily: 'var(--font-dm-sans)', transition: 'all 0.15s',
          }}
        >
          {saving ? '저장 중...' : '메모 추가'}
        </button>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════
// 메모 아이템 (인라인 수정 가능)
// ════════════════════════════════════════════

function NoteItem({ note, onUpdate, onDelete }: {
  note: Note
  onUpdate: (id: string, content: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [editing, setEditing]   = useState(false)
  const [content, setContent]   = useState(note.content)
  const [hovered, setHovered]   = useState(false)
  const [saving, setSaving]     = useState(false)

  const handleSave = async () => {
    if (!content.trim()) return
    setSaving(true)
    await onUpdate(note.id, content.trim())
    setSaving(false)
    setEditing(false)
  }

  const handleCancel = () => {
    setContent(note.content)
    setEditing(false)
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE8DF',
        borderRadius: '12px',
        padding: '16px 20px',
        transition: 'box-shadow 0.15s',
        boxShadow: hovered ? '0 2px 10px rgba(44,24,16,0.06)' : 'none',
      }}
    >
      {editing ? (
        <>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            autoFocus
            rows={3}
            style={{
              width: '100%', border: '1.5px solid #C8860A', borderRadius: '8px',
              padding: '10px 12px', fontSize: '14px', lineHeight: 1.7,
              color: '#2C1810', fontFamily: 'var(--font-dm-sans)',
              outline: 'none', resize: 'none', boxSizing: 'border-box',
              backgroundColor: '#FDFAF5',
            }}
          />
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px', justifyContent: 'flex-end' }}>
            <button onClick={handleCancel} style={btnStyle('secondary')}>취소</button>
            <button onClick={handleSave} disabled={saving} style={btnStyle('primary')}>
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#3D2B1F', margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>
              {note.content}
            </p>
            <p style={{ fontSize: '11px', color: '#9B8878', margin: 0 }}>
              {formatDate(note.created_at)}
              {note.updated_at !== note.created_at && ' · 수정됨'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '4px', opacity: hovered ? 1 : 0, transition: 'opacity 0.15s', flexShrink: 0 }}>
            <button
              onClick={() => setEditing(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', fontSize: '14px', color: '#9B8878' }}
              title="수정"
            >
              ✏️
            </button>
            <button
              onClick={() => onDelete(note.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', fontSize: '14px', color: '#C0785A' }}
              title="삭제"
            >
              🗑
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════
// 버튼 스타일 헬퍼
// ════════════════════════════════════════════

function btnStyle(type: 'primary' | 'secondary'): React.CSSProperties {
  return {
    padding: '7px 16px', borderRadius: '7px',
    border: type === 'secondary' ? '1px solid #EDE8DF' : 'none',
    backgroundColor: type === 'primary' ? '#C8860A' : 'transparent',
    color: type === 'primary' ? '#FFF' : '#9B8878',
    fontSize: '13px', fontFamily: 'var(--font-dm-sans)',
    cursor: 'pointer',
  }
}