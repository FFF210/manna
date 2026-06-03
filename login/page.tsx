'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// 이 페이지는 로그인 여부를 확인하고
// 로그인 O → 대시보드로
// 로그인 X → 로그인 페이지로 보냄
export default function Home() {
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push('/dashboard')
      else router.push('/login')
    })
  }, [router])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FDFAF5',
    }}>
      <p style={{ color: '#9B8878', fontSize: '14px', fontFamily: 'var(--font-dm-sans)' }}>
        불러오는 중...
      </p>
    </div>
  )
}
