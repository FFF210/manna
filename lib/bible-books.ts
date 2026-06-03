// 성경 66권 데이터
// code: 내부 식별자, ko: 한국어, en: 영어, zh: 중국어

export type BibleBook = {
  code: string
  ko: string
  en: string
  zh: string
}

export const BIBLE_BOOKS: BibleBook[] = [
  // ── 구약 ──────────────────────────────────────
  { code: 'GEN', ko: '창세기',        en: 'Genesis',         zh: '创世记'     },
  { code: 'EXO', ko: '출애굽기',      en: 'Exodus',          zh: '出埃及记'   },
  { code: 'LEV', ko: '레위기',        en: 'Leviticus',       zh: '利未记'     },
  { code: 'NUM', ko: '민수기',        en: 'Numbers',         zh: '民数记'     },
  { code: 'DEU', ko: '신명기',        en: 'Deuteronomy',     zh: '申命记'     },
  { code: 'JOS', ko: '여호수아',      en: 'Joshua',          zh: '约书亚记'   },
  { code: 'JDG', ko: '사사기',        en: 'Judges',          zh: '士师记'     },
  { code: 'RUT', ko: '룻기',          en: 'Ruth',            zh: '路得记'     },
  { code: '1SA', ko: '사무엘상',      en: '1 Samuel',        zh: '撒母耳记上' },
  { code: '2SA', ko: '사무엘하',      en: '2 Samuel',        zh: '撒母耳记下' },
  { code: '1KI', ko: '열왕기상',      en: '1 Kings',         zh: '列王纪上'   },
  { code: '2KI', ko: '열왕기하',      en: '2 Kings',         zh: '列王纪下'   },
  { code: '1CH', ko: '역대상',        en: '1 Chronicles',    zh: '历代志上'   },
  { code: '2CH', ko: '역대하',        en: '2 Chronicles',    zh: '历代志下'   },
  { code: 'EZR', ko: '에스라',        en: 'Ezra',            zh: '以斯拉记'   },
  { code: 'NEH', ko: '느헤미야',      en: 'Nehemiah',        zh: '尼希米记'   },
  { code: 'EST', ko: '에스더',        en: 'Esther',          zh: '以斯帖记'   },
  { code: 'JOB', ko: '욥기',          en: 'Job',             zh: '约伯记'     },
  { code: 'PSA', ko: '시편',          en: 'Psalms',          zh: '诗篇'       },
  { code: 'PRO', ko: '잠언',          en: 'Proverbs',        zh: '箴言'       },
  { code: 'ECC', ko: '전도서',        en: 'Ecclesiastes',    zh: '传道书'     },
  { code: 'SNG', ko: '아가',          en: 'Song of Solomon', zh: '雅歌'       },
  { code: 'ISA', ko: '이사야',        en: 'Isaiah',          zh: '以赛亚书'   },
  { code: 'JER', ko: '예레미야',      en: 'Jeremiah',        zh: '耶利米书'   },
  { code: 'LAM', ko: '예레미야애가',  en: 'Lamentations',    zh: '耶利米哀歌' },
  { code: 'EZK', ko: '에스겔',        en: 'Ezekiel',         zh: '以西结书'   },
  { code: 'DAN', ko: '다니엘',        en: 'Daniel',          zh: '但以理书'   },
  { code: 'HOS', ko: '호세아',        en: 'Hosea',           zh: '何西阿书'   },
  { code: 'JOL', ko: '요엘',          en: 'Joel',            zh: '约珥书'     },
  { code: 'AMO', ko: '아모스',        en: 'Amos',            zh: '阿摩司书'   },
  { code: 'OBA', ko: '오바댜',        en: 'Obadiah',         zh: '俄巴底亚书' },
  { code: 'JON', ko: '요나',          en: 'Jonah',           zh: '约拿书'     },
  { code: 'MIC', ko: '미가',          en: 'Micah',           zh: '弥迦书'     },
  { code: 'NAH', ko: '나훔',          en: 'Nahum',           zh: '那鸿书'     },
  { code: 'HAB', ko: '하박국',        en: 'Habakkuk',        zh: '哈巴谷书'   },
  { code: 'ZEP', ko: '스바냐',        en: 'Zephaniah',       zh: '西番雅书'   },
  { code: 'HAG', ko: '학개',          en: 'Haggai',          zh: '哈该书'     },
  { code: 'ZEC', ko: '스가랴',        en: 'Zechariah',       zh: '撒迦利亚书' },
  { code: 'MAL', ko: '말라기',        en: 'Malachi',         zh: '玛拉基书'   },

  // ── 신약 ──────────────────────────────────────
  { code: 'MAT', ko: '마태복음',        en: 'Matthew',         zh: '马太福音'   },
  { code: 'MRK', ko: '마가복음',        en: 'Mark',            zh: '马可福音'   },
  { code: 'LUK', ko: '누가복음',        en: 'Luke',            zh: '路加福音'   },
  { code: 'JHN', ko: '요한복음',        en: 'John',            zh: '约翰福音'   },
  { code: 'ACT', ko: '사도행전',        en: 'Acts',            zh: '使徒行传'   },
  { code: 'ROM', ko: '로마서',          en: 'Romans',          zh: '罗马书'     },
  { code: '1CO', ko: '고린도전서',      en: '1 Corinthians',   zh: '哥林多前书' },
  { code: '2CO', ko: '고린도후서',      en: '2 Corinthians',   zh: '哥林多后书' },
  { code: 'GAL', ko: '갈라디아서',      en: 'Galatians',       zh: '加拉太书'   },
  { code: 'EPH', ko: '에베소서',        en: 'Ephesians',       zh: '以弗所书'   },
  { code: 'PHP', ko: '빌립보서',        en: 'Philippians',     zh: '腓立比书'   },
  { code: 'COL', ko: '골로새서',        en: 'Colossians',      zh: '歌罗西书'   },
  { code: '1TH', ko: '데살로니가전서',  en: '1 Thessalonians', zh: '帖撒罗尼迦前书' },
  { code: '2TH', ko: '데살로니가후서',  en: '2 Thessalonians', zh: '帖撒罗尼迦后书' },
  { code: '1TI', ko: '디모데전서',      en: '1 Timothy',       zh: '提摩太前书' },
  { code: '2TI', ko: '디모데후서',      en: '2 Timothy',       zh: '提摩太后书' },
  { code: 'TIT', ko: '디도서',          en: 'Titus',           zh: '提多书'     },
  { code: 'PHM', ko: '빌레몬서',        en: 'Philemon',        zh: '腓利门书'   },
  { code: 'HEB', ko: '히브리서',        en: 'Hebrews',         zh: '希伯来书'   },
  { code: 'JAS', ko: '야고보서',        en: 'James',           zh: '雅各书'     },
  { code: '1PE', ko: '베드로전서',      en: '1 Peter',         zh: '彼得前书'   },
  { code: '2PE', ko: '베드로후서',      en: '2 Peter',         zh: '彼得后书'   },
  { code: '1JN', ko: '요한1서',         en: '1 John',          zh: '约翰一书'   },
  { code: '2JN', ko: '요한2서',         en: '2 John',          zh: '约翰二书'   },
  { code: '3JN', ko: '요한3서',         en: '3 John',          zh: '约翰三书'   },
  { code: 'JUD', ko: '유다서',          en: 'Jude',            zh: '犹大书'     },
  { code: 'REV', ko: '요한계시록',      en: 'Revelation',      zh: '启示录'     },
]

// code로 책 찾기
export function getBibleBook(code: string): BibleBook | undefined {
  return BIBLE_BOOKS.find(b => b.code === code)
}

// 검색어로 책 찾기 (한/영/중 모두 검색)
export function searchBibleBooks(query: string): BibleBook[] {
  if (!query.trim()) return BIBLE_BOOKS
  const q = query.toLowerCase()
  return BIBLE_BOOKS.filter(b =>
    b.ko.includes(query) ||
    b.en.toLowerCase().includes(q) ||
    b.zh.includes(query)
  )
}
