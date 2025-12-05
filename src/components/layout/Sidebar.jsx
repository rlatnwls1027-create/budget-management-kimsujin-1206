import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useJsonBin } from '../../hooks/useJsonBin'

// 아이콘 컴포넌트
const DashboardIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
)

const BudgetIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)

const ExpenseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

const MasterIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

const ReportIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

const LogoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
)

const icons = {
  dashboard: DashboardIcon,
  budget: BudgetIcon,
  expense: ExpenseIcon,
  master: MasterIcon,
  report: ReportIcon
}

const roleLabels = {
  user: '사용자',
  manager: '관리자',
  executive: '임원'
}

const roleColors = {
  user: 'bg-green-100 text-green-700',
  manager: 'bg-blue-100 text-blue-700',
  executive: 'bg-purple-100 text-purple-700'
}

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, canManageMaster, canManageBudget, isRole, canViewAllDepartments } = useAuth()
  const { getDepartmentName, feedbacks } = useJsonBin()

  const handleLogout = () => {
    logout()
  }

  // 역할별 메뉴 필터링
  const getMenuItems = () => {
    const items = [
      { path: '/dashboard', label: '대시보드', icon: 'dashboard', show: true }
    ]

    // 예산관리: manager, executive만 (executive는 조회만)
    if (canManageBudget() || isRole('executive')) {
      items.push({ path: '/budget', label: '예산관리', icon: 'budget', show: true })
    }

    // 지출관리: 모든 역할
    items.push({ path: '/expense', label: '지출관리', icon: 'expense', show: true })

    // 보고서: 전체 부서 조회 권한이 있는 사용자만
    if (canViewAllDepartments()) {
      items.push({ path: '/report', label: '보고서', icon: 'report', show: true })
    }

    // 마스터관리: manager만
    if (canManageMaster()) {
      items.push({ path: '/master', label: '마스터관리', icon: 'master', show: true })
    }

    return items.filter(item => item.show)
  }

  const menuItems = getMenuItems()

  // 읽지 않은 피드백 수 (user 역할일 때만 표시)
  const unreadFeedbackCount = isRole('user') 
    ? feedbacks.filter(f => f.targetDepartmentId === user?.departmentId && !f.isRead).length
    : 0

  return (
    <>
      {/* 모바일 오버레이 */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* 사이드바 */}
      <aside 
        className={`
          fixed top-0 left-0 z-50 h-full w-60 bg-white shadow-card
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* 로고 영역 */}
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-card flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <div>
                <h1 className="font-bold text-slate-800 text-lg leading-tight">비상교육</h1>
                <p className="text-xs text-slate-500">예산관리 시스템</p>
              </div>
            </div>
          </div>

          {/* 메뉴 영역 */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const IconComponent = icons[item.icon]
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) => `
                        flex items-center gap-3 px-4 py-3 rounded-card
                        transition-all duration-200
                        ${isActive 
                          ? 'bg-primary text-white shadow-card' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
                        }
                      `}
                    >
                      <IconComponent />
                      <span className="font-medium">{item.label}</span>
                      {/* 지출관리에 피드백 배지 표시 (user만) */}
                      {item.path === '/expense' && unreadFeedbackCount > 0 && (
                        <span className="ml-auto px-2 py-0.5 bg-accent text-white text-xs font-medium rounded-full">
                          {unreadFeedbackCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* 사용자 정보 영역 */}
          <div className="p-4 border-t border-slate-100">
            <div className="bg-slate-50 rounded-card p-4">
              {/* 사용자 기본 정보 */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-primary font-bold">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 truncate">{user?.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${roleColors[user?.role] || roleColors.user}`}>
                      {roleLabels[user?.role] || '사용자'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 소속 부서 */}
              <div className="px-3 py-2 bg-white rounded-lg mb-3">
                <p className="text-xs text-slate-400 mb-0.5">소속 부서</p>
                <p className="text-sm font-medium text-slate-700">
                  {getDepartmentName(user?.departmentId)}
                </p>
              </div>

              {/* 역할별 안내 메시지 */}
              {isRole('user') && (
                <div className="px-3 py-2 bg-green-50 rounded-lg mb-3 text-xs text-green-700">
                  자기 부서 데이터만 조회/입력 가능합니다.
                </div>
              )}
              {isRole('executive') && (
                <div className="px-3 py-2 bg-purple-50 rounded-lg mb-3 text-xs text-purple-700">
                  전체 데이터 조회만 가능합니다.
                </div>
              )}
              {isRole('manager') && (
                <div className="px-3 py-2 bg-blue-50 rounded-lg mb-3 text-xs text-blue-700">
                  전체 데이터 관리 권한이 있습니다.
                </div>
              )}

              {/* 로그아웃 버튼 */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 
                         text-slate-600 hover:text-accent hover:bg-accent/10
                         rounded-lg transition-colors duration-200"
              >
                <LogoutIcon />
                <span className="text-sm font-medium">로그아웃</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
