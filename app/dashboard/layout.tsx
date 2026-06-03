'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const NAV_ITEMS = [
  { label: '성구 목록', href: '/dashboard/verses',  icon: '📖' },
  { label: '오늘의 복습', href: '/dashboard/review', icon: '🃏' },
  { label: '연구 일지',  href: '/dashboard/journal', icon: '📝' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState('')
  const router   = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/login')
      else setEmail(session.user.email ?? '')
    })
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FDFAF5', fontFamily: 'var(--font-dm-sans)' }}>

      {/* ── 사이드바 ── */}
      <aside style={{
        width: '220px',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #EDE8DF',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0, left: 0,
        height: '100vh',
      }}>

        {/* 로고 */}
        <div style={{ padding: '28px 24px 24px', borderBottom: '1px solid #EDE8DF' }}>
          <h1 style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '34px',
            fontWeight: 600,
            color: '#2C1810',
            margin: 0,
            lineHeight: 1,
          }}>
            Manna
          </h1>
          <p style={{ fontSize: '11px', color: '#C8860A', margin: '4px 0 0', letterSpacing: '0.3px' }}>
            말씀으로 시작하는 하루
          </p>
        </div>

        {/* 네비게이션 */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {NAV_ITEMS.map(item => {
            const active = pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href} style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  marginBottom: '2px',
                  backgroundColor: active ? '#F5F0E8' : 'transparent',
                  color: active ? '#2C1810' : '#9B8878',
                  fontSize: '14px',
                  fontWeight: active ? 500 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}>
                  <span style={{ fontSize: '16px' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* 사용자 정보 + 로그아웃 */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #EDE8DF' }}>
          <p style={{
            fontSize: '11px',
            color: '#9B8878',
            margin: '0 0 10px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {email}
          </p>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '7px',
              borderRadius: '7px',
              border: '1px solid #EDE8DF',
              backgroundColor: 'transparent',
              fontSize: '12px',
              color: '#9B8878',
              cursor: 'pointer',
              fontFamily: 'var(--font-dm-sans)',
            }}
          >
            로그아웃
          </button>
        </div>
      </aside>

      {/* ── 메인 콘텐츠 ── */}
      <main style={{ marginLeft: '220px', flex: 1, padding: '40px 48px', maxWidth: '900px' }}>
        {children}
      </main>
    </div>
  )
}
