import { supabase } from './supabase'
import { getBibleBook } from './bible-books'
import type { CardUpdate } from './sm2' 

// ─── 타입 ────────────────────────────────────────

export type Translation = {
  id: string
  verse_id: string
  language: 'ko' | 'en' | 'zh'
  book_display: string
  text: string
}

export type Verse = {
  id: string
  user_id: string
  book_code: string
  chapter: number
  verse_start: number
  verse_end: number | null
  is_favorite: boolean
  created_at: string
  verse_translations: Translation[]
}

// ─── 성구 가져오기 ────────────────────────────────

export async function getVerses(): Promise<Verse[]> {
  const { data, error } = await supabase
    .from('verses')
    .select('*, verse_translations(*)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

// ─── 성구 추가 ────────────────────────────────────
// 성구를 추가하면 SM-2 카드도 자동으로 생성됨

export async function addVerse({
  bookCode,
  chapter,
  verseStart,
  verseEnd,
  translations, // [{ language: 'ko', text: '...' }, ...]
}: {
  bookCode: string
  chapter: number
  verseStart: number
  verseEnd?: number | null
  translations: { language: 'ko' | 'en' | 'zh'; text: string }[]
}) {
  // 1. 현재 로그인한 사용자 확인
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요해요.')

  // 2. verses 테이블에 삽입
  const { data: verse, error: verseError } = await supabase
    .from('verses')
    .insert({
      user_id:     user.id,
      book_code:   bookCode,
      chapter,
      verse_start: verseStart,
      verse_end:   verseEnd ?? null,
    })
    .select()
    .single()

  if (verseError) {
    // 이미 있는 성구를 또 추가하려는 경우
    if (verseError.code === '23505') throw new Error('이미 추가된 성구예요.')
    throw verseError
  }

  // 3. verse_translations 테이블에 삽입
  //    book_display는 bible-books.ts에서 자동으로 가져옴
  const book = getBibleBook(bookCode)
  const translationsToInsert = translations
    .filter(t => t.text.trim()) // 빈 번역은 건너뜀
    .map(t => ({
      verse_id:     verse.id,
      language:     t.language,
      book_display: book?.[t.language] ?? bookCode,
      text:         t.text.trim(),
    }))

  if (translationsToInsert.length === 0) {
    throw new Error('최소 하나의 언어로 본문을 입력해주세요.')
  }

  const { error: transError } = await supabase
    .from('verse_translations')
    .insert(translationsToInsert)

  if (transError) throw transError

  // 4. SM-2 카드 자동 생성
  //    복습 날짜를 오늘로 설정해서 바로 복습 가능하게
  // 카드 2개 - 양방향
const { error: cardError } = await supabase
  .from('cards')
  .insert([
    {
      user_id:          user.id,
      verse_id:         verse.id,
      ease_factor:      2.5,
      interval_days:    1,
      repetitions:      0,
      next_review_date: new Date().toISOString().split('T')[0],
      direction:        'ref_to_text',  // 참조 → 본문
    },
    {
      user_id:          user.id,
      verse_id:         verse.id,
      ease_factor:      2.5,
      interval_days:    1,
      repetitions:      0,
      next_review_date: new Date().toISOString().split('T')[0],
      direction:        'text_to_ref',  // 본문 → 참조
    },
  ])

  if (cardError) throw cardError

  return verse
}

// ─── 성구 삭제 ────────────────────────────────────
// verse_translations, cards는 CASCADE로 자동 삭제됨

export async function deleteVerse(verseId: string) {
  const { error } = await supabase
    .from('verses')
    .delete()
    .eq('id', verseId)

  if (error) throw error
}

// ─── 즐겨찾기 토글 ───────────────────────────────

export async function toggleFavorite(verseId: string, value: boolean) {
  const { error } = await supabase
    .from('verses')
    .update({ is_favorite: value })
    .eq('id', verseId)

  if (error) throw error
}

// ─── 헬퍼: 성구 참조 텍스트 만들기 ──────────────
// 예: "시편 103:14" 또는 "Psalms 103:14"

export function getReference(verse: Verse, lang: 'ko' | 'en' | 'zh' = 'ko'): string {
  const translation = verse.verse_translations.find(t => t.language === lang)
    ?? verse.verse_translations[0]
  const bookName = translation?.book_display ?? verse.book_code
  const verseRange = verse.verse_end
    ? `${verse.verse_start}-${verse.verse_end}`
    : verse.verse_start
  return `${bookName} ${verse.chapter}:${verseRange}`
}

// 카드와 연결된 성구 정보까지 포함한 타입
export type ReviewCard = {
  id: string
  ease_factor: number
  interval_days: number
  repetitions: number
  next_review_date: string
  last_reviewed_at: string | null
  direction: 'ref_to_text' | 'text_to_ref'
  verses: Verse  // verses 테이블과 조인
}
 
// ─── 오늘 복습할 카드 가져오기 ──────────────────────────
// next_review_date가 오늘 이하인 카드만 가져옴
 
export async function getCardsForReview(): Promise<ReviewCard[]> {
  const today = new Date().toISOString().split('T')[0]  // 'YYYY-MM-DD'
 
  const { data, error } = await supabase
    .from('cards')
    .select(`
      *,
      verses (
        *,
        verse_translations (*)
      )
    `)
    .lte('next_review_date', today)
    .order('next_review_date', { ascending: true })
 
  if (error) throw error
  return (data ?? []) as ReviewCard[]
}
 
// ─── 복습 결과 저장 ──────────────────────────────────────
// SM-2 계산 결과를 DB에 업데이트
 
export async function updateCardAfterReview(cardId: string, update: CardUpdate) {
  const { error } = await supabase
    .from('cards')
    .update({
      ease_factor:      update.ease_factor,
      interval_days:    update.interval_days,
      repetitions:      update.repetitions,
      next_review_date: update.next_review_date,
      last_reviewed_at: update.last_reviewed_at,
    })
    .eq('id', cardId)
 
  if (error) throw error
}

// ─── 성구 단건 조회 (상세 페이지용) ─────────────────
export async function getVerseById(id: string) {
  const { data, error } = await supabase
    .from('verses')
    .select(`*, verse_translations(*), cards(*)`)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

// ─── 노트 목록 ───────────────────────────────────────
export async function getNotes(verseId: string) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('verse_id', verseId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

// ─── 노트 추가 ───────────────────────────────────────
export async function addNote(verseId: string, content: string) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요해요.')

  const { data, error } = await supabase
    .from('notes')
    .insert({ user_id: user.id, verse_id: verseId, content })
    .select()
    .single()

  if (error) throw error
  return data
}

// ─── 노트 수정 ───────────────────────────────────────
export async function updateNote(noteId: string, content: string) {
  const { error } = await supabase
    .from('notes')
    .update({ content })
    .eq('id', noteId)

  if (error) throw error
}

// ─── 노트 삭제 ───────────────────────────────────────
export async function deleteNote(noteId: string) {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)

  if (error) throw error
}

// ─── 일지 전체 목록 ──────────────────────────────────
export async function getJournals() {
  const { data, error } = await supabase
    .from('journals')
    .select('*')
    .order('entry_date', { ascending: false })

  if (error) throw error
  return data ?? []
}

// ─── 일지 저장 (새 글 or 수정 모두 처리) ─────────────
export async function saveJournal({
  id, entryDate, studyRange, content
}: {
  id?: string
  entryDate: string   // 'YYYY-MM-DD'
  studyRange: string
  content: string
}) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('로그인이 필요해요.')

  const { data, error } = await supabase
    .from('journals')
    .upsert(
      { id, user_id: user.id, entry_date: entryDate, study_range: studyRange, content },
      { onConflict: 'user_id,entry_date' }
    )
    .select()
    .single()

  if (error) throw error
  return data
}

// ─── 일지 삭제 ───────────────────────────────────────
export async function deleteJournal(id: string) {
  const { error } = await supabase
    .from('journals')
    .delete()
    .eq('id', id)

  if (error) throw error
}