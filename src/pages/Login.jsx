import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Button from '../components/common/Button'
import Input from '../components/common/Input'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.username || !formData.password) {
      setError('아이디와 비밀번호를 입력하세요.')
      return
    }
    
    setLoading(true)
    
    try {
      const result = await login(formData.username, formData.password)
      
      if (result.success) {
        navigate('/dashboard')
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-blue-600 to-blue-800 flex items-center justify-center p-4">
      {/* 배경 장식 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
      </div>
      
      <div className="relative w-full max-w-md">
        {/* 로그인 카드 */}
        <div className="bg-white rounded-card shadow-xl p-8 animate-fadeIn">
          {/* 로고 */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-card mb-4">
              <span className="text-white font-bold text-2xl">V</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">비상교육</h1>
            <p className="text-slate-500 mt-1">예산관리 시스템</p>
          </div>
          
          {/* 로그인 폼 */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="아이디"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="아이디를 입력하세요"
              autoComplete="username"
            />
            
            <Input
              label="비밀번호"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              autoComplete="current-password"
            />
            
            {error && (
              <div className="p-3 bg-accent/10 border border-accent/20 rounded-card">
                <p className="text-sm text-accent">{error}</p>
              </div>
            )}
            
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
            >
              로그인
            </Button>
          </form>
          
          {/* 테스트 계정 안내 */}
          <div className="mt-6 p-4 bg-slate-50 rounded-card">
            <p className="text-xs text-slate-500 font-medium mb-2">테스트 계정</p>
            <div className="space-y-1 text-xs text-slate-600">
              <p><span className="font-medium">관리자:</span> admin / 1234</p>
              <p><span className="font-medium">사용자:</span> user1 / 1234</p>
              <p><span className="font-medium">임원:</span> exec / 1234</p>
            </div>
          </div>
        </div>
        
        {/* 푸터 */}
        <p className="text-center text-white/60 text-sm mt-6">
          © 2024 비상교육. All rights reserved.
        </p>
      </div>
    </div>
  )
}

