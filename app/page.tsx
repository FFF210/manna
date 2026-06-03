'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [message, setMessage]   = useState({ text: '', isError: false })
  const router = useRouter()

  const handleAuth = async () => {
    if (!email || !password) {
      setMessage({ text: '이메일과 비밀번호를 입력해주세요.', isError: true })
      return
    }

    setLoading(true)
    setMessage({ text: '', isError: false })

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage({ text: error.message, isError: true })
      else setMessage({ text: '이메일을 확인해 인증을 완료해주세요 ✉️', isError: false })
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage({ text: '이메일 또는 비밀번호가 올바르지 않아요.', isError: true })
      else router.push('/dashboard')
    }

    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAuth()
  }

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FDFAF5',
      // 미세한 노이즈 텍스처로 양피지 느낌
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E")`,
    }}>
      <div style={{
        width: '100%',
        maxWidth: '380px',
        margin: '0 16px',
        padding: '48px 40px',
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        border: '1px solid #EDE8DF',
        boxShadow: '0 4px 32px rgba(44, 24, 16, 0.06)',
        animation: 'fadeUp 0.4s ease-out',
      }}>

        {/* 로고 */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h1 style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '48px',
            fontWeight: 600,
            color: '#2C1810',
            margin: '0 0 6px 0',
            letterSpacing: '-0.5px',
            lineHeight: 1,
          }}>
            Manna
          </h1>
          <p style={{
            fontFamily: 'var(--font-dm-sans)',
            fontSize: '13px',
            color: '#9B8878',
            margin: 0,
            letterSpacing: '0.3px',
          }}>
            말씀으로 시작하는 하루
          </p>
        </div>

        {/* 로그인 / 회원가입 탭 */}
        <div style={{
          display: 'flex',
          backgroundColor: '#F5F0E8',
          borderRadius: '10px',
          padding: '4px',
          marginBottom: '24px',
        }}>
          {['로그인', '회원가입'].map((label, i) => {
            const active = i === (isSignUp ? 1 : 0)
            return (
              <button
                key={label}
                onClick={() => { setIsSignUp(i === 1); setMessage({ text: '', isError: false }) }}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontFamily: 'var(--font-dm-sans)',
                  fontWeight: active ? 500 : 400,
                  color: active ? '#2C1810' : '#9B8878',
                  backgroundColor: active ? '#FFFFFF' : 'transparent',
                  boxShadow: active ? '0 1px 4px rgba(44, 24, 16, 0.1)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* 입력 필드 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Input
            type="password"
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* 메시지 */}
        {message.text && (
          <p style={{
            marginTop: '12px',
            fontSize: '12px',
            textAlign: 'center',
            fontFamily: 'var(--font-dm-sans)',
            color: message.isError ? '#B94040' : '#5A8A5A',
            lineHeight: 1.5,
          }}>
            {message.text}
          </p>
        )}

        {/* 버튼 */}
        <button
          onClick={handleAuth}
          disabled={loading}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '14px',
            borderRadius: '12px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontFamily: 'var(--font-dm-sans)',
            fontWeight: 500,
            color: '#FFFFFF',
            backgroundColor: loading ? '#D4A857' : '#C8860A',
            transition: 'background-color 0.2s ease, transform 0.1s ease',
            letterSpacing: '0.2px',
          }}
          onMouseEnter={e => !loading && ((e.target as HTMLElement).style.backgroundColor = '#B87A09')}
          onMouseLeave={e => !loading && ((e.target as HTMLElement).style.backgroundColor = '#C8860A')}
        >
          {loading ? '처리 중...' : isSignUp ? '계정 만들기' : '시작하기'}
        </button>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  )
}

// 재사용 가능한 Input 컴포넌트
function Input({
  type, placeholder, value, onChange, onKeyDown
}: {
  type: string
  placeholder: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onKeyDown: (e: React.KeyboardEvent) => void
}) {
  const [focused, setFocused] = useState(false)

  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: '100%',
        padding: '13px 16px',
        borderRadius: '10px',
        border: `1.5px solid ${focused ? '#C8860A' : 'transparent'}`,
        backgroundColor: '#F5F0E8',
        fontSize: '14px',
        fontFamily: 'var(--font-dm-sans)',
        color: '#2C1810',
        outline: 'none',
        transition: 'border-color 0.2s ease',
        boxSizing: 'border-box',
      }}
    />
  )
}
