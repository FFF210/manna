'use client'

import { useState, useEffect } from 'react'
import { getCardsForReview, updateCardAfterReview, getReference, type ReviewCard } from '@/lib/db'
import { calculateNextReview, type Quality } from '@/lib/sm2'

// ════════════════════════════════════════════
// 메인 페이지
// ════════════════════════════════════════════

export default function ReviewPage() {
  const [cards, setCards]           = useState<ReviewCard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading]       = useState(true)
  const [results, setResults]       = useState<{ quality: Quality }[]>([])

  useEffect(() => {
    getCardsForReview()
      .then(setCards)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleRate = async (quality: Quality) => {
    const card = cards[currentIndex]
    const update = calculateNextReview(
      { ease_factor: card.ease_factor, interval_days: card.interval_days, repetitions: card.repetitions },
      quality
    )
    await updateCardAfterReview(card.id, update)
    setResults(prev => [...prev, { quality }])
    setCurrentIndex(prev => prev + 1)
  }

  if (loading) return <CenteredMessage>불러오는 중...</CenteredMessage>

  if (cards.length === 0) return <NoCardsState />

  if (currentIndex >= cards.length) return <CompletionState cards={cards} results={results} />

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-cormorant)', fontSize: '36px', fontWeight: 600, color: '#2C1810', margin: '0 0 4px' }}>
            오늘의 복습
          </h2>
          <p style={{ fontSize: '13px', color: '#9B8878', margin: 0 }}>
            {currentIndex + 1} / {cards.length}
          </p>
        </div>
      </div>

      {/* 진행 바 */}
      <div style={{ height: '4px', backgroundColor: '#EDE8DF', borderRadius: '2px', marginBottom: '40px' }}>
        <div style={{
          height: '100%',
          width: `${(currentIndex / cards.length) * 100}%`,
          backgroundColor: '#C8860A',
          borderRadius: '2px',
          transition: 'width 0.4s ease',
        }} />
      </div>

      <FlashCard
        key={currentIndex}  // key 바꾸면 카드가 새로 마운트 → 자동 리셋
        card={cards[currentIndex]}
        onRate={handleRate}
      />
    </div>
  )
}

// ════════════════════════════════════════════
// 플래시 카드
// ════════════════════════════════════════════

type LangKey = 'ko' | 'en' | 'zh'
const LANG_LABELS: Record<LangKey, string> = { ko: '한국어', en: 'English', zh: '中文' }

function FlashCard({ card, onRate }: { card: ReviewCard; onRate: (q: Quality) => void }) {
  const [flipped, setFlipped]       = useState(false)
  const [rating, setRating]         = useState(false)
  const [activeLang, setActiveLang] = useState<LangKey>('ko')
 
  const verse        = card.verses
  const translations = verse.verse_translations
  const reference    = getReference(verse)
  const availableLangs = translations.map(t => t.language) as LangKey[]
  const currentText  = translations.find(t => t.language === activeLang)?.text
    ?? translations[0]?.text ?? ''
 
  // ── 방향에 따라 앞/뒷면 결정 ──────────────────────
  const isRefToText = card.direction === 'ref_to_text'
  const frontHint   = isRefToText ? '본문을 떠올려보세요' : '어디에 있는 말씀인가요?'
 
  const handleRate = async (quality: Quality) => {
    if (rating) return
    setRating(true)
    await onRate(quality)
  }
 
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {/* 카드 */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EDE8DF',
        borderRadius: '20px',
        padding: '48px 40px',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 24px rgba(44,24,16,0.06)',
        textAlign: 'center',
        animation: 'fadeUp 0.3s ease-out',
      }}>
 
        {!flipped ? (
          // ── 앞면 ─────────────────────────────────────
          <>
            {isRefToText ? (
              // 참조 → 본문: 앞면에 참조 크게
              <p style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: '32px', fontWeight: 600,
                color: '#2C1810', margin: '0 0 12px',
              }}>
                {reference}
              </p>
            ) : (
              // 본문 → 참조: 앞면에 본문 텍스트
              <>
                {availableLangs.length > 1 && (
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '16px' }}>
                    {availableLangs.map(lang => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '20px', border: 'none',
                          fontSize: '12px', cursor: 'pointer',
                          fontFamily: 'var(--font-dm-sans)',
                          backgroundColor: activeLang === lang ? '#2C1810' : '#F5F0E8',
                          color: activeLang === lang ? '#FFF' : '#9B8878',
                        }}
                      >
                        {LANG_LABELS[lang]}
                      </button>
                    ))}
                  </div>
                )}
                <p style={{
                  fontSize: '16px', lineHeight: 1.8,
                  color: '#3D2B1F', margin: 0,
                  whiteSpace: 'pre-wrap',
                }}>
                  {currentText}
                </p>
              </>
            )}
            <p style={{ fontSize: '13px', color: '#C8860A', margin: '16px 0 0' }}>
              {frontHint}
            </p>
          </>
        ) : (
          // ── 뒷면 ─────────────────────────────────────
          <div style={{ width: '100%', animation: 'fadeUp 0.25s ease-out' }}>
            {isRefToText ? (
              // 참조 → 본문: 뒷면에 본문 텍스트
              <>
                <p style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '18px', fontWeight: 600,
                  color: '#9B8878', margin: '0 0 20px',
                }}>
                  {reference}
                </p>
                {availableLangs.length > 1 && (
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '14px' }}>
                    {availableLangs.map(lang => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '20px', border: 'none',
                          fontSize: '12px', cursor: 'pointer',
                          fontFamily: 'var(--font-dm-sans)',
                          backgroundColor: activeLang === lang ? '#2C1810' : '#F5F0E8',
                          color: activeLang === lang ? '#FFF' : '#9B8878',
                        }}
                      >
                        {LANG_LABELS[lang]}
                      </button>
                    ))}
                  </div>
                )}
                <p style={{
                  fontSize: '16px', lineHeight: 1.8,
                  color: '#3D2B1F', margin: 0,
                  whiteSpace: 'pre-wrap',
                }}>
                  {currentText}
                </p>
              </>
            ) : (
              // 본문 → 참조: 뒷면에 참조 크게
              <>
                <p style={{
                  fontSize: '14px', color: '#9B8878',
                  margin: '0 0 16px', lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}>
                  {currentText}
                </p>
                <p style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '32px', fontWeight: 600,
                  color: '#2C1810', margin: 0,
                }}>
                  {reference}
                </p>
              </>
            )}
          </div>
        )}
      </div>
 
      {/* 버튼 영역 */}
      <div style={{ marginTop: '24px' }}>
        {!flipped ? (
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => setFlipped(true)}
              style={{
                padding: '14px 40px',
                borderRadius: '12px', border: 'none',
                backgroundColor: '#2C1810', color: '#FFF',
                fontSize: '15px', fontWeight: 500,
                fontFamily: 'var(--font-dm-sans)',
                cursor: 'pointer',
              }}
            >
              {isRefToText ? '본문 보기 →' : '참조 보기 →'}
            </button>
          </div>
        ) : (
          <div>
            <p style={{ textAlign: 'center', fontSize: '13px', color: '#9B8878', margin: '0 0 14px' }}>
              얼마나 잘 외웠나요?
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <RatingButton
                emoji="😵" label="못 외웠어요" sublabel="다시 내일"
                color="#C0785A" bgColor="#FDF0EB"
                disabled={rating} onClick={() => handleRate(0)}
              />
              <RatingButton
                emoji="🤔" label="애매해요" sublabel="6일 후"
                color="#A07830" bgColor="#FDF6EB"
                disabled={rating} onClick={() => handleRate(3)}
              />
              <RatingButton
                emoji="😊" label="외웠어요!" sublabel="더 오래 후"
                color="#4A7C5A" bgColor="#EBF5EF"
                disabled={rating} onClick={() => handleRate(5)}
              />
            </div>
          </div>
        )}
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
// 평가 버튼
// ════════════════════════════════════════════

function RatingButton({ emoji, label, sublabel, color, bgColor, disabled, onClick }: {
  emoji: string; label: string; sublabel: string
  color: string; bgColor: string
  disabled: boolean; onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: 1,
        padding: '14px 8px',
        borderRadius: '12px',
        border: `1.5px solid ${hovered && !disabled ? color : 'transparent'}`,
        backgroundColor: bgColor,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'all 0.15s',
        fontFamily: 'var(--font-dm-sans)',
      }}
    >
      <div style={{ fontSize: '24px', marginBottom: '6px' }}>{emoji}</div>
      <div style={{ fontSize: '13px', fontWeight: 500, color }}>{label}</div>
      <div style={{ fontSize: '11px', color: '#9B8878', marginTop: '2px' }}>{sublabel}</div>
    </button>
  )
}

// ════════════════════════════════════════════
// 완료 화면
// ════════════════════════════════════════════

function CompletionState({ cards, results }: { cards: ReviewCard[]; results: { quality: Quality }[] }) {
  const perfect  = results.filter(r => r.quality === 5).length
  const okay     = results.filter(r => r.quality === 3).length
  const failed   = results.filter(r => r.quality === 0).length

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', textAlign: 'center', paddingTop: '40px' }}>
      <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
      <h2 style={{
        fontFamily: 'var(--font-cormorant)',
        fontSize: '36px', fontWeight: 600, color: '#2C1810', margin: '0 0 8px',
      }}>
        오늘 복습 완료!
      </h2>
      <p style={{ fontSize: '14px', color: '#9B8878', margin: '0 0 36px' }}>
        {cards.length}개의 성구를 복습했어요
      </p>

      {/* 결과 요약 */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '36px' }}>
        {[
          { emoji: '😊', label: '외웠어요', count: perfect, color: '#4A7C5A', bg: '#EBF5EF' },
          { emoji: '🤔', label: '애매해요', count: okay,    color: '#A07830', bg: '#FDF6EB' },
          { emoji: '😵', label: '못 외웠어요', count: failed,  color: '#C0785A', bg: '#FDF0EB' },
        ].map(item => (
          <div key={item.label} style={{
            flex: 1, padding: '16px',
            backgroundColor: item.bg,
            borderRadius: '12px',
          }}>
            <div style={{ fontSize: '24px' }}>{item.emoji}</div>
            <div style={{ fontSize: '24px', fontWeight: 600, color: item.color, margin: '4px 0' }}>
              {item.count}
            </div>
            <div style={{ fontSize: '12px', color: '#9B8878' }}>{item.label}</div>
          </div>
        ))}
      </div>

      <p style={{ fontSize: '13px', color: '#9B8878' }}>
        내일 또 확인해보세요 🌾
      </p>
    </div>
  )
}

// ════════════════════════════════════════════
// 복습할 카드 없음
// ════════════════════════════════════════════

function NoCardsState() {
  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', textAlign: 'center', paddingTop: '60px' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>✨</div>
      <h2 style={{
        fontFamily: 'var(--font-cormorant)',
        fontSize: '30px', fontWeight: 600, color: '#2C1810', margin: '0 0 8px',
      }}>
        오늘 복습할 카드가 없어요
      </h2>
      <p style={{ fontSize: '14px', color: '#9B8878', lineHeight: 1.6 }}>
        모든 복습을 마쳤거나 아직 성구를 추가하지 않았어요.<br />
        성구를 추가하면 바로 복습을 시작할 수 있어요.
      </p>
    </div>
  )
}

// ════════════════════════════════════════════
// 헬퍼
// ════════════════════════════════════════════

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '80px' }}>
      <p style={{ fontSize: '14px', color: '#9B8878' }}>{children}</p>
    </div>
  )
}
