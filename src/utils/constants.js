// jsonbin.io 설정
export const JSONBIN_CONFIG = {
  BASE_URL: 'https://api.jsonbin.io/v3',
  MASTER_KEY: '$2a$10$/ltomDlVVI4BtjHlnWXFoe4scGkG9W67ipiv64l/WoTvFOdnihyzG',
  BIN_ID_KEY: 'visang_budget_bin_id'
}

// 초기 데이터
export const INITIAL_DEPARTMENTS = [
  { id: 'dept-1', name: '마케팅팀' },
  { id: 'dept-2', name: '개발팀' },
  { id: 'dept-3', name: '영업팀' },
  { id: 'dept-4', name: '경영지원팀' },
  { id: 'dept-5', name: '콘텐츠팀' }
]

export const INITIAL_BUSINESSES = [
  { id: 'biz-1', name: 'AIDT' },
  { id: 'biz-2', name: '이러닝' },
  { id: 'biz-3', name: '출판' },
  { id: 'biz-4', name: '기타' }
]

export const INITIAL_ACCOUNTS = [
  { id: 'acc-1', name: '지급수수료', type: 'fixed' },
  { id: 'acc-2', name: '외주용역비', type: 'variable' },
  { id: 'acc-3', name: '마케팅비', type: 'variable' },
  { id: 'acc-4', name: '인건비', type: 'fixed' },
  { id: 'acc-5', name: '운영비', type: 'fixed' }
]

export const INITIAL_USERS = [
  { id: 'user-1', username: 'admin', password: '1234', name: '관리자', role: 'manager', departmentId: 'dept-4' },
  { id: 'user-2', username: 'user1', password: '1234', name: '김사원', role: 'user', departmentId: 'dept-1' },
  { id: 'user-3', username: 'exec', password: '1234', name: '이임원', role: 'executive', departmentId: 'dept-4' }
]

// 초기 피드백 데이터
export const INITIAL_FEEDBACKS = [
  {
    id: 'feedback-1',
    title: '마케팅비 집행 현황 검토',
    content: '11월 마케팅비 집행률이 120%를 초과했습니다. 예산 재조정이 필요합니다.',
    targetDepartmentId: 'dept-1',
    targetYear: 2025,
    targetMonth: 11,
    isRead: false,
    createdAt: new Date(2025, 10, 15).toISOString(),
    createdBy: 'user-1'
  },
  {
    id: 'feedback-2',
    title: '개발팀 외주용역비 확인',
    content: '외주용역비 사용 내역서 제출 부탁드립니다.',
    targetDepartmentId: 'dept-2',
    targetYear: 2025,
    targetMonth: 10,
    isRead: true,
    createdAt: new Date(2025, 9, 20).toISOString(),
    createdBy: 'user-1'
  }
]

// 샘플 데이터 생성 함수
export function generateSampleData() {
  const budgets = []
  const expenses = []
  
  const years = [2024, 2025]
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  
  let budgetId = 1
  let expenseId = 1
  
  years.forEach(year => {
    // 2025년은 현재 월까지만
    const availableMonths = year === 2025 ? months.filter(m => m <= 12) : months
    
    availableMonths.forEach(month => {
      INITIAL_DEPARTMENTS.forEach(dept => {
        INITIAL_BUSINESSES.forEach(biz => {
          INITIAL_ACCOUNTS.forEach(acc => {
            // 70% 확률로 예산 생성
            if (Math.random() > 0.3) {
              // 예산: 1000만 ~ 5000만 랜덤
              const plannedAmount = Math.floor(Math.random() * 40000000) + 10000000
              
              budgets.push({
                id: `budget-${budgetId++}`,
                year,
                month,
                departmentId: dept.id,
                businessId: biz.id,
                accountId: acc.id,
                plannedAmount,
                createdAt: new Date(year, month - 1, 1).toISOString(),
                createdBy: 'user-1'
              })
              
              // 지출: 예산의 70% ~ 120% 랜덤
              const ratio = 0.7 + Math.random() * 0.5
              const actualAmount = Math.floor(plannedAmount * ratio)
              
              expenses.push({
                id: `expense-${expenseId++}`,
                year,
                month,
                departmentId: dept.id,
                businessId: biz.id,
                accountId: acc.id,
                actualAmount,
                projectName: `${dept.name} ${biz.name} 프로젝트`,
                vendor: ['(주)파트너A', '(주)파트너B', '(주)파트너C', '프리랜서'][Math.floor(Math.random() * 4)],
                memo: '',
                createdAt: new Date(year, month - 1, 15).toISOString(),
                createdBy: 'user-1'
              })
            }
          })
        })
      })
    })
  })
  
  return { budgets, expenses, feedbacks: INITIAL_FEEDBACKS }
}

// 역할별 권한
export const ROLE_PERMISSIONS = {
  user: {
    canViewDashboard: true,
    canViewAllDepartments: false,
    canManageBudget: false,
    canManageExpense: true,
    canManageMaster: false,
    canWriteFeedback: false
  },
  manager: {
    canViewDashboard: true,
    canViewAllDepartments: true,
    canManageBudget: true,
    canManageExpense: true,
    canManageMaster: true,
    canWriteFeedback: true
  },
  executive: {
    canViewDashboard: true,
    canViewAllDepartments: true,
    canManageBudget: false,
    canManageExpense: false,
    canManageMaster: false,
    canWriteFeedback: false
  }
}

// 메뉴 아이템 (역할별 필터링은 Sidebar에서)
export const MENU_ITEMS = [
  { path: '/dashboard', label: '대시보드', icon: 'dashboard', roles: ['user', 'manager', 'executive'] },
  { path: '/budget', label: '예산관리', icon: 'budget', roles: ['manager', 'executive'] },
  { path: '/expense', label: '지출관리', icon: 'expense', roles: ['user', 'manager', 'executive'] },
  { path: '/master', label: '마스터관리', icon: 'master', roles: ['manager'] }
]
