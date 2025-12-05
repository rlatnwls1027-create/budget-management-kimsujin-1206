import { useLocation } from 'react-router-dom'

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

const pageTitles = {
  '/dashboard': '대시보드',
  '/budget': '예산관리',
  '/expense': '지출관리',
  '/report': '보고서',
  '/master': '마스터관리'
}

export default function Header({ onMenuClick }) {
  const location = useLocation()
  const title = pageTitles[location.pathname] || '대시보드'

  return (
    <header className="bg-white shadow-card rounded-card mb-6 sticky top-0 z-30">
      <div className="px-4 py-4 lg:px-6">
        <div className="flex items-center justify-between">
          {/* 햄버거 메뉴 (모바일) */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 
                     transition-colors duration-200"
          >
            <MenuIcon />
          </button>

          {/* 페이지 타이틀 */}
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>

          {/* 우측 영역 */}
          <div className="flex items-center gap-4">
            {/* 현재 날짜 */}
            <div className="hidden sm:block text-sm text-slate-500">
              {new Date().toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'short'
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

