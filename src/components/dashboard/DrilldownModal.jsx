import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Modal from '../common/Modal'
import Button from '../common/Button'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { formatNumber, formatCurrency, formatPercent } from '../../utils/format'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-card shadow-lg border border-slate-100">
        <p className="font-semibold text-slate-800 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4 text-sm py-0.5">
            <span style={{ color: entry.color }}>{entry.name}</span>
            <span className="font-medium">{formatNumber(entry.value)}원</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

// 달성률에 따른 색상
const getRateColor = (rate) => {
  if (rate >= 100) return 'text-accent'
  if (rate >= 80) return 'text-warning'
  return 'text-success'
}

const getRateBg = (rate) => {
  if (rate >= 100) return 'bg-red-50'
  if (rate >= 80) return 'bg-amber-50'
  return 'bg-green-50'
}

export default function DrilldownModal({ 
  isOpen, 
  onClose, 
  department, 
  year,
  startMonth = 1,
  endMonth = 12,
  onWriteFeedback 
}) {
  const { budgets, expenses, accounts, getAccountName } = useJsonBin()
  const { canWriteFeedback } = useAuth()

  // 해당 부서의 월별 데이터
  const monthlyData = useMemo(() => {
    if (!department) return []

    const months = []
    for (let m = startMonth; m <= endMonth; m++) {
      const monthBudgets = budgets.filter(b => 
        b.departmentId === department.id && b.year === year && b.month === m
      )
      const monthExpenses = expenses.filter(e => 
        e.departmentId === department.id && e.year === year && e.month === m
      )

      const budget = monthBudgets.reduce((sum, b) => sum + b.plannedAmount, 0)
      const expense = monthExpenses.reduce((sum, e) => sum + e.actualAmount, 0)

      months.push({
        month: `${m}월`,
        monthNum: m,
        budget,
        expense,
        rate: budget > 0 ? (expense / budget) * 100 : 0
      })
    }
    return months
  }, [department, budgets, expenses, year, startMonth, endMonth])

  // 계정과목별 데이터
  const accountData = useMemo(() => {
    if (!department) return []

    return accounts.map(acc => {
      const accBudgets = budgets.filter(b => 
        b.departmentId === department.id && 
        b.accountId === acc.id && 
        b.year === year &&
        b.month >= startMonth &&
        b.month <= endMonth
      )
      const accExpenses = expenses.filter(e => 
        e.departmentId === department.id && 
        e.accountId === acc.id && 
        e.year === year &&
        e.month >= startMonth &&
        e.month <= endMonth
      )

      const budget = accBudgets.reduce((sum, b) => sum + b.plannedAmount, 0)
      const expense = accExpenses.reduce((sum, e) => sum + e.actualAmount, 0)
      const diff = budget - expense
      const rate = budget > 0 ? (expense / budget) * 100 : 0

      return {
        id: acc.id,
        name: acc.name,
        type: acc.type,
        budget,
        expense,
        diff,
        rate
      }
    }).filter(a => a.budget > 0 || a.expense > 0)
  }, [department, accounts, budgets, expenses, year, startMonth, endMonth])

  // 요약 통계
  const summary = useMemo(() => {
    const totalBudget = monthlyData.reduce((sum, m) => sum + m.budget, 0)
    const totalExpense = monthlyData.reduce((sum, m) => sum + m.expense, 0)
    
    return {
      totalBudget,
      totalExpense,
      balance: totalBudget - totalExpense,
      rate: totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0
    }
  }, [monthlyData])

  if (!department) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${department.name} 상세 현황`}
      size="xl"
      footer={
        <div className="flex justify-between">
          {canWriteFeedback() && onWriteFeedback && (
            <Button onClick={onWriteFeedback}>
              피드백 작성
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            닫기
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 요약 카드 */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-card p-4 text-center">
            <p className="text-xs text-blue-600 mb-1">총 예산</p>
            <p className="text-xl font-bold text-blue-700">{formatCurrency(summary.totalBudget)}</p>
          </div>
          <div className="bg-green-50 rounded-card p-4 text-center">
            <p className="text-xs text-green-600 mb-1">총 지출</p>
            <p className="text-xl font-bold text-green-700">{formatCurrency(summary.totalExpense)}</p>
          </div>
          <div className={`rounded-card p-4 text-center ${summary.balance >= 0 ? 'bg-slate-50' : 'bg-red-50'}`}>
            <p className="text-xs text-slate-600 mb-1">잔여</p>
            <p className={`text-xl font-bold ${summary.balance >= 0 ? 'text-slate-700' : 'text-accent'}`}>
              {formatCurrency(summary.balance)}
            </p>
          </div>
          <div className={`rounded-card p-4 text-center ${getRateBg(summary.rate)}`}>
            <p className="text-xs text-slate-600 mb-1">집행률</p>
            <p className={`text-xl font-bold ${getRateColor(summary.rate)}`}>
              {formatPercent(summary.rate)}
            </p>
          </div>
        </div>

        {/* 월별 추이 차트 */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3">월별 추이</h4>
          <div className="h-64 bg-slate-50 rounded-card p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis 
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `${(v / 10000000).toFixed(0)}천만`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="budget" name="예산" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="실적" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 계정과목별 테이블 */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3">계정과목별 현황</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">계정과목</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">유형</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">계획</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">실적</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">차이</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">달성률</th>
                </tr>
              </thead>
              <tbody>
                {accountData.map((acc, idx) => (
                  <tr key={acc.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{acc.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        acc.type === 'fixed' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {acc.type === 'fixed' ? '고정' : '변동'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">{formatNumber(acc.budget)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{formatNumber(acc.expense)}</td>
                    <td className={`px-4 py-3 text-right font-medium ${acc.diff >= 0 ? 'text-success' : 'text-accent'}`}>
                      {acc.diff >= 0 ? '+' : ''}{formatNumber(acc.diff)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRateBg(acc.rate)} ${getRateColor(acc.rate)}`}>
                        {acc.rate.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-semibold">
                  <td className="px-4 py-3 text-slate-800" colSpan={2}>합계</td>
                  <td className="px-4 py-3 text-right text-slate-800">{formatNumber(summary.totalBudget)}</td>
                  <td className="px-4 py-3 text-right text-slate-800">{formatNumber(summary.totalExpense)}</td>
                  <td className={`px-4 py-3 text-right ${summary.balance >= 0 ? 'text-success' : 'text-accent'}`}>
                    {summary.balance >= 0 ? '+' : ''}{formatNumber(summary.balance)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRateBg(summary.rate)} ${getRateColor(summary.rate)}`}>
                      {summary.rate.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* 기간 정보 */}
        <div className="text-xs text-slate-400 text-right">
          {year}년 {startMonth}월 ~ {endMonth}월 기준
        </div>
      </div>
    </Modal>
  )
}

