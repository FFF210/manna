/**
 * SM-2 간격 반복 알고리즘
 *
 * 파인만식 설명:
 * 카드마다 "난이도(ease_factor)"와 "다음까지 며칠(interval_days)"을 갖고 있어요.
 * 복습 후 평가에 따라 이 숫자들이 업데이트돼요:
 *   - 잘 외웠으면 → 더 오래 있다가 보여줘도 됨 (interval 증가)
 *   - 헷갈렸으면 → 빨리 다시 보여줘야 함 (interval 감소 or 리셋)
 */

export type Quality = 0 | 3 | 5
// 0 = 못 외웠어요 (실패)
// 3 = 애매해요   (겨우 성공)
// 5 = 외웠어요!  (완벽)

export type CardStats = {
  ease_factor:  number  // 난이도 계수 (기본 2.5, 최소 1.3)
  interval_days: number  // 다음 복습까지 며칠
  repetitions:  number  // 지금까지 성공한 복습 횟수
}

export type CardUpdate = CardStats & {
  next_review_date: string  // 'YYYY-MM-DD'
  last_reviewed_at: string  // ISO 8601
}

export function calculateNextReview(current: CardStats, quality: Quality): CardUpdate {
  let { ease_factor, interval_days, repetitions } = current

  if (quality < 3) {
    // ── 실패: 처음부터 다시 ──────────────────────────
    repetitions  = 0
    interval_days = 1
    // ease_factor는 내리지 않음 (원래 SM-2와 약간 다름, 더 친절한 버전)

  } else {
    // ── 성공: 간격을 늘림 ───────────────────────────
    if      (repetitions === 0) interval_days = 1
    else if (repetitions === 1) interval_days = 6
    else interval_days = Math.round(interval_days * ease_factor)

    repetitions += 1

    // ease_factor 조정
    // quality=5: +0.1 (더 쉬워짐)
    // quality=3: -0.14 (약간 어려워짐)
    ease_factor = ease_factor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
    ease_factor = Math.max(1.3, Math.round(ease_factor * 1000) / 1000)
  }

  // 다음 복습 날짜 계산
  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + interval_days)

  return {
    ease_factor,
    interval_days,
    repetitions,
    next_review_date: nextDate.toISOString().split('T')[0],
    last_reviewed_at: new Date().toISOString(),
  }
}
