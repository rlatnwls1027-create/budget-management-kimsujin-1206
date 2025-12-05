import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Layout from './components/layout/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import BudgetManagement from './pages/BudgetManagement'
import ExpenseManagement from './pages/ExpenseManagement'
import MasterManagement from './pages/MasterManagement'
import Report from './pages/Report'

// 인증된 사용자만 접근 가능한 라우트
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }
  
  return user ? children : <Navigate to="/login" replace />
}

// 특정 역할만 접근 가능한 라우트
function RoleRoute({ children, allowedRoles = [] }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

// 권한 체크 라우트 (권한이 있는 사용자만)
function PermissionRoute({ children, permission }) {
  const { user, hasPermission, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (permission && !hasPermission(permission)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

function App() {
  return (
    <Routes>
      {/* 로그인 페이지 */}
      <Route path="/login" element={<Login />} />
      
      {/* 인증 필요한 페이지들 */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        {/* 기본 경로는 대시보드로 리다이렉트 */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        {/* 대시보드 - 모든 인증된 사용자 접근 가능 */}
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* 예산관리 - manager, executive만 접근 가능 (executive는 조회만) */}
        <Route 
          path="budget" 
          element={
            <RoleRoute allowedRoles={['manager', 'executive']}>
              <BudgetManagement />
            </RoleRoute>
          } 
        />
        
        {/* 지출관리 - 모든 인증된 사용자 접근 가능 (역할별 필터링은 페이지 내에서) */}
        <Route path="expense" element={<ExpenseManagement />} />
        
        {/* 보고서 - manager, executive만 접근 가능 */}
        <Route 
          path="report" 
          element={
            <RoleRoute allowedRoles={['manager', 'executive']}>
              <Report />
            </RoleRoute>
          } 
        />
        
        {/* 마스터관리 - manager만 접근 가능 */}
        <Route 
          path="master" 
          element={
            <PermissionRoute permission="canManageMaster">
              <MasterManagement />
            </PermissionRoute>
          } 
        />
      </Route>
      
      {/* 없는 페이지는 대시보드로 리다이렉트 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
