'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { getVerses, addVerse, deleteVerse, toggleFavorite, getReference, type Verse } from '@/lib/db'
import { searchBibleBooks, type BibleBook } from '@/lib/bible-books'

// ════════════════════════════════════════════
// 메인 페이지
// ════════════════════════════════════════════

export default function VersesPage() {
  const router = useRouter()
  const [verses, setVerses] = useState<Verse[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const displayedVerses = showFavoritesOnly
    ? verses.filter(v => v.is_favorite)
    : verses

  const loadVerses = async () => {
    try {
      const data = await getVerses()
      setVerses(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadVerses() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('이 성구를 삭제할까요?')) return
    setDeletingId(id)
    try {
      await deleteVerse(id)
      setVerses(prev => prev.filter(v => v.id !== id))
    } catch (e: any) {
      alert(e.message)
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleFavorite = async (id: string, current: boolean) => {
    try {
      await toggleFavorite(id, !current)
      setVerses(prev => prev.map(v => v.id === id ? { ...v, is_favorite: !current } : v))
    } catch (e: any) {
      alert(e.message)
    }
  }

  const handleSave = async (formData: any) => {
    await addVerse(formData)
    await loadVerses()
    setShowModal(false)
  }

  if (loading) return <LoadingState />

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
            성구 목록
          </h2>
          <p style={{ fontSize: '13px', color: '#9B8878', margin: 0 }}>
            {showFavoritesOnly
              ? `즐겨찾기 ${displayedVerses.length}개`
              : verses.length > 0 ? `${verses.length}개의 성구` : '아직 성구가 없어요'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowFavoritesOnly(prev => !prev)}
            style={{
              ...styles.secondaryButton,
              backgroundColor: showFavoritesOnly ? '#FDF6EB' : 'transparent',
              borderColor: showFavoritesOnly ? '#C8860A' : '#EDE8DF',
              color: showFavoritesOnly ? '#C8860A' : '#9B8878',
            }}
          >
            {showFavoritesOnly ? '⭐ 즐겨찾기' : '☆ 즐겨찾기'}
          </button>
          <button onClick={() => setShowModal(true)} style={styles.primaryButton}>
            + 성구 추가
          </button>
        </div>
      </div>

      {/* ── 에러 ── */}
      {error && (
        <p style={{ color: '#B94040', fontSize: '13px', marginBottom: '16px' }}>{error}</p>
      )}

      {/* ── 목록 ── */}
      {verses.length === 0 ? (
        <EmptyState onAdd={() => setShowModal(true)} />
      ) : displayedVerses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: '32px', marginBottom: '12px' }}>⭐</p>
          <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '22px', color: '#2C1810', margin: '0 0 8px' }}>
            즐겨찾기한 성구가 없어요
          </p>
          <p style={{ fontSize: '14px', color: '#9B8878' }}>
            성구 카드의 ☆을 눌러 즐겨찾기에 추가해보세요
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {displayedVerses.map(verse => (
            <VerseCard
              key={verse.id}
              verse={verse}
              isDeleting={deletingId === verse.id}
              onDelete={() => handleDelete(verse.id)}
              onToggleFavorite={() => handleToggleFavorite(verse.id, verse.is_favorite)}
            />
          ))}
        </div>
      )}

      {/* ── 추가 모달 ── */}
      {showModal && (
        <AddVerseModal
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

// ════════════════════════════════════════════
// 성구 카드
// ════════════════════════════════════════════

function VerseCard({ verse, isDeleting, onDelete, onToggleFavorite }: {
  verse: Verse
  isDeleting: boolean
  onDelete: () => void
  onToggleFavorite: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const router = useRouter()
  const koText = verse.verse_translations.find(t => t.language === 'ko')?.text
    ?? verse.verse_translations[0]?.text ?? ''
  const languages = verse.verse_translations.map(t => t.language)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE8DF',
        borderRadius: '14px',
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px',
        opacity: isDeleting ? 0.5 : 1,
        transition: 'box-shadow 0.15s, opacity 0.15s',
        boxShadow: hovered ? '0 2px 12px rgba(44,24,16,0.07)' : 'none',
      }}
    >
      <div
        style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
        onClick={() => router.push(`/dashboard/verses/${verse.id}`)}
      >
        <p style={{
          fontFamily: 'var(--font-cormorant)',
          fontSize: '18px', fontWeight: 600,
          color: '#2C1810', margin: '0 0 6px',
        }}>
          {getReference(verse)}
        </p>
        <p style={{
          fontSize: '14px', color: '#6B5744',
          margin: '0 0 12px', lineHeight: 1.6,
          overflow: 'hidden', textOverflow: 'ellipsis',
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        } as any}>
          {koText}
        </p>
        <div style={{ display: 'flex', gap: '6px' }}>
          {languages.map(lang => (
            <span key={lang} style={{
              padding: '2px 8px', borderRadius: '20px',
              fontSize: '11px', backgroundColor: '#F5F0E8',
              color: '#9B8878', fontWeight: 500,
            }}>
              {lang.toUpperCase()}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', flexShrink: 0, alignItems: 'center' }}>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite() }}
          title={verse.is_favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
            fontSize: '18px',
            opacity: verse.is_favorite ? 1 : (hovered ? 0.5 : 0.2),
            transition: 'opacity 0.15s',
          }}
        >
          {verse.is_favorite ? '⭐' : '☆'}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          title="삭제"
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
            fontSize: '16px', color: '#C0785A',
            opacity: hovered ? 0.7 : 0, transition: 'opacity 0.15s',
          }}
        >
          🗑
        </button>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════
// 추가 모달
// ════════════════════════════════════════════

type LangKey = 'ko' | 'en' | 'zh'
const LANG_LABELS: Record<LangKey, string> = { ko: '한국어', en: 'English', zh: '中文' }

function AddVerseModal({ onSave, onClose }: {
  onSave: (data: any) => Promise<void>
  onClose: () => void
}) {
  const [bookSearch, setBookSearch] = useState('')
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null)
  const [showBookList, setShowBookList] = useState(false)
  const [chapter, setChapter] = useState('')
  const [verseStart, setVerseStart] = useState('')
  const [verseEnd, setVerseEnd] = useState('')
  const [activeTab, setActiveTab] = useState<LangKey>('ko')
  const [texts, setTexts] = useState<Record<LangKey, string>>({ ko: '', en: '', zh: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const bookInputRef = useRef<HTMLInputElement>(null)

  const bookResults = searchBibleBooks(bookSearch).slice(0, 8)

  const handleSelectBook = (book: BibleBook) => {
    setSelectedBook(book)
    setBookSearch(book.ko)
    setShowBookList(false)
  }

  const handleSave = async () => {
    setError('')
    if (!selectedBook) return setError('책을 선택해주세요.')
    if (!chapter) return setError('장을 입력해주세요.')
    if (!verseStart) return setError('절을 입력해주세요.')
    if (!texts.ko && !texts.en && !texts.zh)
      return setError('최소 하나의 언어로 본문을 입력해주세요.')

    setSaving(true)
    try {
      await onSave({
        bookCode: selectedBook.code,
        chapter: parseInt(chapter),
        verseStart: parseInt(verseStart),
        verseEnd: verseEnd ? parseInt(verseEnd) : null,
        translations: (['ko', 'en', 'zh'] as LangKey[])
          .filter(lang => texts[lang].trim())
          .map(lang => ({ language: lang, text: texts[lang] })),
      })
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
        width: '100%', maxWidth: '520px', padding: '32px',
        boxShadow: '0 20px 60px rgba(44,24,16,0.15)',
        animation: 'fadeUp 0.25s ease-out',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-cormorant)', fontSize: '26px', fontWeight: 600, color: '#2C1810', margin: 0 }}>
            성구 추가
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9B8878' }}>
            ✕
          </button>
        </div>

        <label style={styles.label}>책 이름</label>
        <div style={{ position: 'relative', marginBottom: '12px' }}>
          <input
            ref={bookInputRef}
            value={bookSearch}
            onChange={e => { setBookSearch(e.target.value); setShowBookList(true); setSelectedBook(null) }}
            onFocus={() => setShowBookList(true)}
            placeholder="예: 시편, Psalms, 诗篇"
            style={styles.input}
          />
          {showBookList && bookSearch && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0,
              backgroundColor: '#FFF', border: '1px solid #EDE8DF',
              borderRadius: '10px', marginTop: '4px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              zIndex: 10, overflow: 'hidden',
            }}>
              {bookResults.length === 0 ? (
                <div style={{ padding: '12px 16px', fontSize: '13px', color: '#9B8878' }}>결과 없음</div>
              ) : (
                bookResults.map(book => (
                  <div
                    key={book.code}
                    onClick={() => handleSelectBook(book)}
                    style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', color: '#2C1810', display: 'flex', gap: '8px', alignItems: 'center' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F5F0E8')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span style={{ fontWeight: 500 }}>{book.ko}</span>
                    <span style={{ color: '#9B8878', fontSize: '12px' }}>{book.en}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          {[
            { label: '장', value: chapter, setter: setChapter, placeholder: '103' },
            { label: '절 (시작)', value: verseStart, setter: setVerseStart, placeholder: '14' },
            { label: '절 (끝, 선택)', value: verseEnd, setter: setVerseEnd, placeholder: '16' },
          ].map(({ label, value, setter, placeholder }) => (
            <div key={label} style={{ flex: 1 }}>
              <label style={styles.label}>{label}</label>
              <input
                type="number" min="1" value={value} placeholder={placeholder}
                onChange={e => setter(e.target.value)}
                style={styles.input}
              />
            </div>
          ))}
        </div>

        <label style={styles.label}>본문</label>
        <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
          {(['ko', 'en', 'zh'] as LangKey[]).map(lang => (
            <button
              key={lang}
              onClick={() => setActiveTab(lang)}
              style={{
                padding: '6px 14px', borderRadius: '8px', border: 'none',
                cursor: 'pointer', fontSize: '13px', fontFamily: 'var(--font-dm-sans)',
                backgroundColor: activeTab === lang ? '#2C1810' : '#F5F0E8',
                color: activeTab === lang ? '#FFF' : '#9B8878',
                fontWeight: activeTab === lang ? 500 : 400,
                position: 'relative',
              }}
            >
              {LANG_LABELS[lang]}
              {texts[lang].trim() && (
                <span style={{
                  position: 'absolute', top: '4px', right: '4px',
                  width: '5px', height: '5px', borderRadius: '50%',
                  backgroundColor: '#C8860A',
                }} />
              )}
            </button>
          ))}
        </div>
        <textarea
          value={texts[activeTab]}
          onChange={e => setTexts(prev => ({ ...prev, [activeTab]: e.target.value }))}
          placeholder={
            activeTab === 'ko' ? '한국어 본문을 입력하세요' :
              activeTab === 'en' ? 'Enter English text (optional)' :
                '输入中文文本（可选）'
          }
          rows={4}
          style={{ ...styles.input, resize: 'vertical', lineHeight: 1.6 }}
        />

        {error && <p style={{ color: '#B94040', fontSize: '12px', margin: '8px 0 0' }}>{error}</p>}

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
// 빈 상태 / 로딩
// ════════════════════════════════════════════

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📖</div>
      <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: '22px', color: '#2C1810', margin: '0 0 8px' }}>
        아직 성구가 없어요
      </p>
      <p style={{ fontSize: '14px', color: '#9B8878', margin: '0 0 24px' }}>
        외우고 싶은 성구를 추가해보세요
      </p>
      <button onClick={onAdd} style={styles.primaryButton}>+ 첫 성구 추가하기</button>
    </div>
  )
}

function LoadingState() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
      <p style={{ fontSize: '14px', color: '#9B8878' }}>불러오는 중...</p>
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