import { useMemo, useState, useCallback } from 'react'
import { useJsonBin } from '../hooks/useJsonBin'
import { useAuth } from '../hooks/useAuth'
import DashboardFilter from '../components/dashboard/DashboardFilter'
import KPICard, { BudgetIcon, ExpenseIcon, BalanceIcon, RateIcon } from '../components/dashboard/KPICard'
import DepartmentStackChart from '../components/dashboard/DepartmentStackChart'
import MonthlyTrendChart from '../components/dashboard/MonthlyTrendChart'
import AccountPieChart from '../components/dashboard/AccountPieChart'
import CostTypeChart from '../components/dashboard/CostTypeChart'
import CrossAnalysisTable from '../components/dashboard/CrossAnalysisTable'
import FeedbackModal from '../components/feedback/FeedbackModal'
import FeedbackList from '../components/feedback/FeedbackList'
import Modal from '../components/common/Modal'
import Card from '../components/common/Card'
import { formatAmountShort, formatPercent, formatNumber } from '../utils/format'

// 부서 상세 모달
function DepartmentDetailModal({ isOpen, onClose, department, budgets, expenses, accounts, canWriteFeedback, onWriteFeedback }) {
  if (!department) return null

  const accountData = accounts.map(acc => {
    const budget = budgets
      .filter(b => b.accountId === acc.id)
      .reduce((sum, b) => sum + b.plannedAmount, 0)
    const expense = expenses
      .filter(e => e.accountId === acc.id)
      .reduce((sum, e) => sum + e.actualAmount, 0)
    return {
      name: acc.name,
      type: acc.type,
      budget,
      expense,
      rate: budget > 0 ? (expense / budget) * 100 : 0
    }
  })

  const totalBudget = accountData.reduce((sum, a) => sum + a.budget, 0)
  const totalExpense = accountData.reduce((sum, a) => sum + a.expense, 0)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${department.name} 상세 현황`}
      size="lg"
      footer={
        canWriteFeedback && (
          <div className="flex justify-end">
            <button
              onClick={onWriteFeedback}
              className="px-4 py-2 bg-primary text-white rounded-card hover:bg-blue-600 transition-colors"
            >
              피드백 작성
            </button>
          </div>
        )
      }
    >
      <div className="space-y-6">
        {/* 요약 */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-card p-4 text-center">
            <p className="text-sm text-slate-500 mb-1">총 예산</p>
            <p className="text-xl font-bold text-primary">{formatAmountShort(totalBudget)}</p>
          </div>
          <div className="bg-green-50 rounded-card p-4 text-center">
            <p className="text-sm text-slate-500 mb-1">총 지출</p>
            <p className="text-xl font-bold text-success">{formatAmountShort(totalExpense)}</p>
          </div>
          <div className="bg-amber-50 rounded-card p-4 text-center">
            <p className="text-sm text-slate-500 mb-1">집행률</p>
            <p className="text-xl font-bold text-warning">
              {totalBudget > 0 ? formatPercent((totalExpense / totalBudget) * 100) : '0%'}
            </p>
          </div>
        </div>

        {/* 계정과목별 상세 */}
        <div>
          <h4 className="font-semibold text-slate-700 mb-3">계정과목별 현황</h4>
          <div className="space-y-2">
            {accountData.map((acc, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800">{acc.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      acc.type === 'fixed' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {acc.type === 'fixed' ? '고정' : '변동'}
                    </span>
                  </div>
                  <div className="mt-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        acc.rate > 100 ? 'bg-accent' : acc.rate > 80 ? 'bg-warning' : 'bg-success'
                      }`}
                      style={{ width: `${Math.min(acc.rate, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="text-slate-600">
                    {formatNumber(acc.expense)} / {formatNumber(acc.budget)}
                  </div>
                  <div className={`font-medium ${
                    acc.rate > 100 ? 'text-accent' : acc.rate > 80 ? 'text-warning' : 'text-success'
                  }`}>
                    {acc.rate.toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}

// Executive 전용 요약 대시보드
function ExecutiveSummary({ kpiData, loading }) {
  return (
    <Card title="핵심 KPI 요약" subtitle="임원용 요약 뷰">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-card">
          <p className="text-sm text-blue-600 font-medium mb-2">총 예산</p>
          <p className="text-3xl font-bold text-blue-700">{formatAmountShort(kpiData.totalBudget)}</p>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-card">
          <p className="text-sm text-green-600 font-medium mb-2">총 지출</p>
          <p className="text-3xl font-bold text-green-700">{formatAmountShort(kpiData.totalExpense)}</p>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-amber-100 rounded-card">
          <p className="text-sm text-amber-600 font-medium mb-2">잔여 예산</p>
          <p className="text-3xl font-bold text-amber-700">{formatAmountShort(kpiData.balance)}</p>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-card">
          <p className="text-sm text-purple-600 font-medium mb-2">집행률</p>
          <p className="text-3xl font-bold text-purple-700">{formatPercent(kpiData.executionRate)}</p>
        </div>
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const { budgets, expenses, departments, accounts, loading, getAccountName } = useJsonBin()
  const { user, canViewAllDepartments, canWriteFeedback, isRole, getUserDepartmentId } = useAuth()
  
  // 필터 상태
  const [filters, setFilters] = useState({
    year: new Date().getFullYear().toString(),
    startMonth: '1',
    endMonth: '12',
    departmentIds: [],
    businessIds: []
  })

  // 부서 상세 모달 상태
  const [detailModal, setDetailModal] = useState({ isOpen: false, department: null, budgets: [], expenses: [] })
  
  // 피드백 모달 상태
  const [feedbackModal, setFeedbackModal] = useState({ 
    isOpen: false, 
    targetDepartmentId: null,
    targetYear: null,
    targetMonth: null
  })

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters)
  }, [])

  // user 역할이면 자기 부서만 필터링
  const effectiveFilters = useMemo(() => {
    if (!canViewAllDepartments() && user?.departmentId) {
      return {
        ...filters,
        departmentIds: [user.departmentId]
      }
    }
    return filters
  }, [filters, canViewAllDepartments, user])

  // 필터링된 데이터
  const filteredData = useMemo(() => {
    const year = parseInt(effectiveFilters.year)
    const startMonth = parseInt(effectiveFilters.startMonth)
    const endMonth = parseInt(effectiveFilters.endMonth)

    const filterByPeriod = (item) => {
      return item.year === year && item.month >= startMonth && item.month <= endMonth
    }

    const filterByDepartment = (item) => {
      if (effectiveFilters.departmentIds.length === 0) return true
      return effectiveFilters.departmentIds.includes(item.departmentId)
    }

    const filterByBusiness = (item) => {
      if (effectiveFilters.businessIds.length === 0) return true
      return effectiveFilters.businessIds.includes(item.businessId)
    }

    return {
      budgets: budgets.filter(b => filterByPeriod(b) && filterByDepartment(b) && filterByBusiness(b)),
      expenses: expenses.filter(e => filterByPeriod(e) && filterByDepartment(e) && filterByBusiness(e))
    }
  }, [budgets, expenses, effectiveFilters])

  // KPI 계산
  const kpiData = useMemo(() => {
    const totalBudget = filteredData.budgets.reduce((sum, b) => sum + b.plannedAmount, 0)
    const totalExpense = filteredData.expenses.reduce((sum, e) => sum + e.actualAmount, 0)
    const balance = totalBudget - totalExpense
    const executionRate = totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0
    
    // 전월 데이터로 증감률 계산
    const year = parseInt(effectiveFilters.year)
    const startMonth = parseInt(effectiveFilters.startMonth)
    const prevMonth = startMonth === 1 ? 12 : startMonth - 1
    const prevYear = startMonth === 1 ? year - 1 : year
    
    const prevBudgets = budgets.filter(b => b.year === prevYear && b.month === prevMonth)
    const prevExpenses = expenses.filter(e => e.year === prevYear && e.month === prevMonth)
    
    const prevBudget = prevBudgets.reduce((sum, b) => sum + b.plannedAmount, 0)
    const prevExpense = prevExpenses.reduce((sum, e) => sum + e.actualAmount, 0)
    
    return {
      totalBudget,
      totalExpense,
      balance,
      executionRate,
      prevBudget,
      prevExpense,
      budgetTrend: prevBudget > 0 ? ((totalBudget - prevBudget) / prevBudget) * 100 : 0,
      expenseTrend: prevExpense > 0 ? ((totalExpense - prevExpense) / prevExpense) * 100 : 0
    }
  }, [filteredData, budgets, expenses, effectiveFilters])

  // 부서별 스택 차트 데이터
  const departmentStackData = useMemo(() => {
    const relevantDepts = effectiveFilters.departmentIds.length > 0
      ? departments.filter(d => effectiveFilters.departmentIds.includes(d.id))
      : departments

    return relevantDepts.map(dept => {
      const deptBudgets = filteredData.budgets.filter(b => b.departmentId === dept.id)
      const deptExpenses = filteredData.expenses.filter(e => e.departmentId === dept.id)
      
      const budget = deptBudgets.reduce((sum, b) => sum + b.plannedAmount, 0)
      const expense = deptExpenses.reduce((sum, e) => sum + e.actualAmount, 0)
      
      return {
        id: dept.id,
        name: dept.name,
        budget,
        executed: expense,
        remaining: Math.max(0, budget - expense)
      }
    })
  }, [departments, filteredData, effectiveFilters.departmentIds])

  // 월별 추이 데이터
  const monthlyTrendData = useMemo(() => {
    const startMonth = parseInt(effectiveFilters.startMonth)
    const endMonth = parseInt(effectiveFilters.endMonth)
    const months = []
    
    for (let i = startMonth; i <= endMonth; i++) {
      const monthBudgets = filteredData.budgets.filter(b => b.month === i)
      const monthExpenses = filteredData.expenses.filter(e => e.month === i)
      
      months.push({
        month: `${i}월`,
        budget: monthBudgets.reduce((sum, b) => sum + b.plannedAmount, 0),
        expense: monthExpenses.reduce((sum, e) => sum + e.actualAmount, 0)
      })
    }
    return months
  }, [filteredData, effectiveFilters])

  // 계정과목별 파이 차트 데이터
  const accountPieData = useMemo(() => {
    return accounts.map(acc => {
      const expense = filteredData.expenses
        .filter(e => e.accountId === acc.id)
        .reduce((sum, e) => sum + e.actualAmount, 0)
      
      return {
        name: acc.name,
        value: expense
      }
    }).filter(d => d.value > 0)
  }, [accounts, filteredData.expenses])

  // 고정비/변동비 차트 데이터
  const costTypeData = useMemo(() => {
    const fixedAccounts = accounts.filter(a => a.type === 'fixed').map(a => a.id)
    const variableAccounts = accounts.filter(a => a.type === 'variable').map(a => a.id)

    const fixedBudget = filteredData.budgets
      .filter(b => fixedAccounts.includes(b.accountId))
      .reduce((sum, b) => sum + b.plannedAmount, 0)
    
    const fixedExpense = filteredData.expenses
      .filter(e => fixedAccounts.includes(e.accountId))
      .reduce((sum, e) => sum + e.actualAmount, 0)

    const variableBudget = filteredData.budgets
      .filter(b => variableAccounts.includes(b.accountId))
      .reduce((sum, b) => sum + b.plannedAmount, 0)
    
    const variableExpense = filteredData.expenses
      .filter(e => variableAccounts.includes(e.accountId))
      .reduce((sum, e) => sum + e.actualAmount, 0)

    const totalExpense = fixedExpense + variableExpense

    return {
      fixed: {
        budget: fixedBudget,
        expense: fixedExpense,
        percent: totalExpense > 0 ? ((fixedExpense / totalExpense) * 100).toFixed(1) : 0
      },
      variable: {
        budget: variableBudget,
        expense: variableExpense,
        percent: totalExpense > 0 ? ((variableExpense / totalExpense) * 100).toFixed(1) : 0
      }
    }
  }, [accounts, filteredData])

  // 교차분석 테이블 데이터
  const crossAnalysisData = useMemo(() => {
    const relevantDepts = effectiveFilters.departmentIds.length > 0
      ? departments.filter(d => effectiveFilters.departmentIds.includes(d.id))
      : departments

    return relevantDepts.map(dept => {
      const deptBudgets = filteredData.budgets.filter(b => b.departmentId === dept.id)
      const deptExpenses = filteredData.expenses.filter(e => e.departmentId === dept.id)

      const accountsData = accounts.map(acc => {
        const planned = deptBudgets
          .filter(b => b.accountId === acc.id)
          .reduce((sum, b) => sum + b.plannedAmount, 0)
        
        const actual = deptExpenses
          .filter(e => e.accountId === acc.id)
          .reduce((sum, e) => sum + e.actualAmount, 0)

        return { accountId: acc.id, planned, actual }
      })

      const totalPlanned = accountsData.reduce((sum, a) => sum + a.planned, 0)
      const totalActual = accountsData.reduce((sum, a) => sum + a.actual, 0)

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        accounts: accountsData,
        totalPlanned,
        totalActual
      }
    })
  }, [departments, accounts, filteredData, effectiveFilters.departmentIds])

  // 차트 클릭 핸들러
  const handleChartClick = (data) => {
    if (data && data.id) {
      const dept = departments.find(d => d.id === data.id)
      if (dept) {
        setDetailModal({
          isOpen: true,
          department: dept,
          budgets: filteredData.budgets.filter(b => b.departmentId === dept.id),
          expenses: filteredData.expenses.filter(e => e.departmentId === dept.id)
        })
      }
    }
  }

  // 피드백 작성 핸들러
  const handleWriteFeedback = () => {
    setFeedbackModal({
      isOpen: true,
      targetDepartmentId: detailModal.department?.id,
      targetYear: parseInt(effectiveFilters.year),
      targetMonth: parseInt(effectiveFilters.endMonth)
    })
    setDetailModal({ isOpen: false, department: null, budgets: [], expenses: [] })
  }

  return (
    <div className="space-y-6">
      {/* user 역할이면 필터 숨김 (자기 부서만 보이므로) */}
      {canViewAllDepartments() && (
        <DashboardFilter onFilterChange={handleFilterChange} />
      )}

      {/* user 역할 안내 */}
      {isRole('user') && (
        <div className="bg-blue-50 border border-blue-200 rounded-card p-4">
          <p className="text-blue-700 text-sm">
            <span className="font-medium">내 부서 현황</span>을 표시하고 있습니다.
          </p>
        </div>
      )}

      {/* Executive 전용 요약 */}
      {isRole('executive') && (
        <ExecutiveSummary kpiData={kpiData} loading={loading} />
      )}

      {/* KPI 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="총 예산"
          value={formatAmountShort(kpiData.totalBudget)}
          subValue={`${effectiveFilters.year}년 ${effectiveFilters.startMonth}~${effectiveFilters.endMonth}월`}
          icon={BudgetIcon}
          color="blue"
          trend={kpiData.budgetTrend}
          loading={loading}
        />
        <KPICard
          title="총 지출"
          value={formatAmountShort(kpiData.totalExpense)}
          icon={ExpenseIcon}
          color="green"
          trend={kpiData.expenseTrend}
          loading={loading}
        />
        <KPICard
          title="잔여 예산"
          value={formatAmountShort(kpiData.balance)}
          subValue={kpiData.balance >= 0 ? '양호' : '초과'}
          icon={BalanceIcon}
          color={kpiData.balance >= 0 ? 'blue' : 'red'}
          loading={loading}
        />
        <KPICard
          title="집행률"
          value={formatPercent(kpiData.executionRate)}
          subValue={kpiData.executionRate > 100 ? '예산 초과' : kpiData.executionRate > 80 ? '주의' : '정상'}
          icon={RateIcon}
          color={kpiData.executionRate > 100 ? 'red' : kpiData.executionRate > 80 ? 'amber' : 'green'}
          loading={loading}
        />
      </div>

      {/* 차트 영역 2x2 그리드 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        <div className="min-w-0">
          <DepartmentStackChart 
            data={departmentStackData} 
            loading={loading}
            onBarClick={handleChartClick}
          />
        </div>
        <div className="min-w-0">
          <MonthlyTrendChart 
            data={monthlyTrendData} 
            loading={loading} 
          />
        </div>
        <div className="min-w-0">
          <AccountPieChart 
            data={accountPieData} 
            loading={loading}
            totalAmount={kpiData.totalExpense}
          />
        </div>
        <div className="min-w-0">
          <CostTypeChart 
            data={costTypeData} 
            loading={loading} 
          />
        </div>
      </div>

      {/* 교차분석 테이블 */}
      {canViewAllDepartments() && (
        <CrossAnalysisTable
          data={crossAnalysisData}
          accounts={accounts}
          departments={departments}
          loading={loading}
          year={effectiveFilters.year}
          startMonth={effectiveFilters.startMonth}
          endMonth={effectiveFilters.endMonth}
        />
      )}

      {/* user 역할이면 피드백 목록 표시 */}
      {isRole('user') && (
        <FeedbackList departmentId={getUserDepartmentId()} />
      )}

      {/* 부서 상세 모달 */}
      <DepartmentDetailModal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, department: null, budgets: [], expenses: [] })}
        department={detailModal.department}
        budgets={detailModal.budgets}
        expenses={detailModal.expenses}
        accounts={accounts}
        canWriteFeedback={canWriteFeedback()}
        onWriteFeedback={handleWriteFeedback}
      />

      {/* 피드백 작성 모달 */}
      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        onClose={() => setFeedbackModal({ isOpen: false, targetDepartmentId: null, targetYear: null, targetMonth: null })}
        targetDepartmentId={feedbackModal.targetDepartmentId}
        targetYear={feedbackModal.targetYear}
        targetMonth={feedbackModal.targetMonth}
      />
    </div>
  )
}
