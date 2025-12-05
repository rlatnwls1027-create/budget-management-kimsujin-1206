import { createContext, useState, useEffect, useCallback } from 'react'
import { authenticateUser } from '../utils/api'

export const AuthContext = createContext(null)

const AUTH_STORAGE_KEY = 'visang_budget_auth'

// 역할별 권한 정의
const ROLE_PERMISSIONS = {
  user: {
    canViewDashboard: true,
    canViewAllDepartments: false,
    canManageBudget: false,
    canManageExpense: true,
    canManageMaster: false,
    canWriteFeedback: false,
    canViewFeedback: true,
    editMode: 'own' // 자기 부서만
  },
  manager: {
    canViewDashboard: true,
    canViewAllDepartments: true,
    canManageBudget: true,
    canManageExpense: true,
    canManageMaster: true,
    canWriteFeedback: true,
    canViewFeedback: true,
    editMode: 'all'
  },
  executive: {
    canViewDashboard: true,
    canViewAllDepartments: true,
    canManageBudget: false,
    canManageExpense: false,
    canManageMaster: false,
    canWriteFeedback: false,
    canViewFeedback: true,
    editMode: 'none' // 조회만
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // 페이지 로드 시 저장된 인증 정보 확인
  useEffect(() => {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY)
    if (savedAuth) {
      try {
        const parsedUser = JSON.parse(savedAuth)
        setUser(parsedUser)
      } catch (error) {
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    }
    setLoading(false)
  }, [])

  // 로그인
  const login = async (username, password) => {
    try {
      const authenticatedUser = await authenticateUser(username, password)
      
      if (authenticatedUser) {
        setUser(authenticatedUser)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authenticatedUser))
        return { success: true }
      }
      
      return { success: false, error: '아이디 또는 비밀번호가 올바르지 않습니다.' }
    } catch (error) {
      return { success: false, error: '로그인 중 오류가 발생했습니다.' }
    }
  }

  // 로그아웃
  const logout = () => {
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  // 역할 확인
  const isRole = useCallback((role) => {
    return user?.role === role
  }, [user])

  // 권한 확인 (기본)
  const hasPermission = useCallback((permission) => {
    if (!user) return false
    const permissions = ROLE_PERMISSIONS[user.role]
    return permissions ? permissions[permission] : false
  }, [user])

  // 특정 부서 데이터 조회 가능 여부
  const canView = useCallback((departmentId) => {
    if (!user) return false
    
    const permissions = ROLE_PERMISSIONS[user.role]
    if (!permissions) return false
    
    // 전체 부서 조회 가능하면 true
    if (permissions.canViewAllDepartments) return true
    
    // 아니면 자기 부서만
    return user.departmentId === departmentId
  }, [user])

  // 데이터 수정 가능 여부
  const canEdit = useCallback((departmentId = null) => {
    if (!user) return false
    
    const permissions = ROLE_PERMISSIONS[user.role]
    if (!permissions) return false
    
    // executive는 수정 불가
    if (permissions.editMode === 'none') return false
    
    // manager는 전체 수정 가능
    if (permissions.editMode === 'all') return true
    
    // user는 자기 부서만
    if (permissions.editMode === 'own') {
      if (!departmentId) return true // 부서 지정 안하면 기본 true
      return user.departmentId === departmentId
    }
    
    return false
  }, [user])

  // 예산 관리 가능 여부
  const canManageBudget = useCallback(() => {
    return hasPermission('canManageBudget')
  }, [hasPermission])

  // 지출 관리 가능 여부
  const canManageExpense = useCallback((departmentId = null) => {
    if (!user) return false
    
    const permissions = ROLE_PERMISSIONS[user.role]
    if (!permissions || !permissions.canManageExpense) return false
    
    // executive는 수정 불가
    if (permissions.editMode === 'none') return false
    
    // manager는 전체
    if (permissions.editMode === 'all') return true
    
    // user는 자기 부서만
    if (!departmentId) return true
    return user.departmentId === departmentId
  }, [user])

  // 마스터 관리 가능 여부
  const canManageMaster = useCallback(() => {
    return hasPermission('canManageMaster')
  }, [hasPermission])

  // 피드백 작성 가능 여부
  const canWriteFeedback = useCallback(() => {
    return hasPermission('canWriteFeedback')
  }, [hasPermission])

  // 전체 부서 조회 가능 여부
  const canViewAllDepartments = useCallback(() => {
    return hasPermission('canViewAllDepartments')
  }, [hasPermission])

  // 사용자의 부서 ID
  const getUserDepartmentId = useCallback(() => {
    return user?.departmentId || null
  }, [user])

  // 역할 라벨
  const getRoleLabel = useCallback(() => {
    const labels = {
      user: '사용자',
      manager: '관리자',
      executive: '임원'
    }
    return labels[user?.role] || '사용자'
  }, [user])

  const value = {
    user,
    loading,
    login,
    logout,
    isRole,
    hasPermission,
    canView,
    canEdit,
    canManageBudget,
    canManageExpense,
    canManageMaster,
    canWriteFeedback,
    canViewAllDepartments,
    getUserDepartmentId,
    getRoleLabel
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
