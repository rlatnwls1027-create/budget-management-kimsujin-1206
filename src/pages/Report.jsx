import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import Card from '../components/common/Card'
import Select from '../components/common/Select'
import Button from '../components/common/Button'
import { useJsonBin } from '../hooks/useJsonBin'
import { useAuth } from '../hooks/useAuth'
import { formatNumber, formatCurrency, formatPercent, getYearOptions } from '../utils/format'
import { exportToExcel } from '../utils/excel'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4']

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

const PERIOD_OPTIONS = [
  { value: 'q1', label: '1분기 (1~3월)' },
  { value: 'q2', label: '2분기 (4~6월)' },
  { value: 'q3', label: '3분기 (7~9월)' },
  { value: 'q4', label: '4분기 (10~12월)' },
  { value: 'h1', label: '상반기 (1~6월)' },
  { value: 'h2', label: '하반기 (7~12월)' },
  { value: 'year', label: '연간' }
]

const PIVOT_OPTIONS = [
  { value: 'department', label: '부서별' },
  { value: 'account', label: '계정과목별' },
  { value: 'business', label: '사업구분별' }
]

// 기간 범위 가져오기
const getPeriodRange = (period) => {
  switch (period) {
    case 'q1': return { start: 1, end: 3 }
    case 'q2': return { start: 4, end: 6 }
    case 'q3': return { start: 7, end: 9 }
    case 'q4': return { start: 10, end: 12 }
    case 'h1': return { start: 1, end: 6 }
    case 'h2': return { start: 7, end: 12 }
    default: return { start: 1, end: 12 }
  }
}

// 커스텀 툴팁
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

export default function Report() {
  const { budgets, expenses, departments, accounts, businesses, getDepartmentName, getAccountName, getBusinessName } = useJsonBin()
  const { canViewAllDepartments } = useAuth()

  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    period: 'year',
    pivotBy: 'department'
  })

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  // 기간 범위
  const periodRange = useMemo(() => getPeriodRange(filters.period), [filters.period])

  // 필터링된 데이터
  const filteredData = useMemo(() => {
    const year = parseInt(filters.year)
    return {
      budgets: budgets.filter(b => 
        b.year === year && b.month >= periodRange.start && b.month <= periodRange.end
      ),
      expenses: expenses.filter(e => 
        e.year === year && e.month >= periodRange.start && e.month <= periodRange.end
      )
    }
  }, [budgets, expenses, filters.year, periodRange])

  // 피벗 데이터 생성
  const pivotData = useMemo(() => {
    const groupBy = filters.pivotBy
    let items = []
    let getName = (id) => id

    if (groupBy === 'department') {
      items = departments
      getName = getDepartmentName
    } else if (groupBy === 'account') {
      items = accounts
      getName = getAccountName
    } else if (groupBy === 'business') {
      items = businesses
      getName = getBusinessName
    }

    return items.map(item => {
      const itemBudgets = filteredData.budgets.filter(b => b[`${groupBy}Id`] === item.id)
      const itemExpenses = filteredData.expenses.filter(e => e[`${groupBy}Id`] === item.id)

      const budget = itemBudgets.reduce((sum, b) => sum + b.plannedAmount, 0)
      const expense = itemExpenses.reduce((sum, e) => sum + e.actualAmount, 0)
      const diff = budget - expense
      const rate = budget > 0 ? (expense / budget) * 100 : 0

      return {
        id: item.id,
        name: getName(item.id),
        budget,
        expense,
        diff,
        rate
      }
    }).filter(d => d.budget > 0 || d.expense > 0)
      .sort((a, b) => b.expense - a.expense)
  }, [filteredData, filters.pivotBy, departments, accounts, businesses, getDepartmentName, getAccountName, getBusinessName])

  // 요약 통계
  const summary = useMemo(() => {
    const totalBudget = pivotData.reduce((sum, d) => sum + d.budget, 0)
    const totalExpense = pivotData.reduce((sum, d) => sum + d.expense, 0)
    return {
      totalBudget,
      totalExpense,
      balance: totalBudget - totalExpense,
      rate: totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0
    }
  }, [pivotData])

  // 파이 차트용 데이터
  const pieData = useMemo(() => {
    return pivotData.map(d => ({
      name: d.name,
      value: d.expense
    })).filter(d => d.value > 0)
  }, [pivotData])

  // 엑셀 내보내기
  const handleExport = () => {
    const periodLabel = PERIOD_OPTIONS.find(p => p.value === filters.period)?.label || filters.period
    const pivotLabel = PIVOT_OPTIONS.find(p => p.value === filters.pivotBy)?.label || filters.pivotBy

    const headers = [pivotLabel.replace('별', ''), '예산', '실적', '차이', '달성률(%)']
    const rows = pivotData.map(d => [
      d.name,
      d.budget,
      d.expense,
      d.diff,
      d.rate.toFixed(1)
    ])

    // 합계 행 추가
    rows.push([
      '합계',
      summary.totalBudget,
      summary.totalExpense,
      summary.balance,
      summary.rate.toFixed(1)
    ])

    const fileName = `보고서_${filters.year}년_${periodLabel}_${pivotLabel}`
    
    exportToExcel({
      headers,
      rows,
      fileName,
      sheetName: '예산보고서',
      title: `${filters.year}년 ${periodLabel} 예산 보고서 (${pivotLabel})`
    })
  }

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

  return (
    <div className="space-y-6">
      {/* 필터 */}
      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <Select
            label="연도"
            name="year"
            value={filters.year}
            onChange={handleFilterChange}
            options={getYearOptions()}
            className="w-32"
          />
          <Select
            label="기간"
            name="period"
            value={filters.period}
            onChange={handleFilterChange}
            options={PERIOD_OPTIONS}
            className="w-48"
          />
          <Select
            label="분석 기준"
            name="pivotBy"
            value={filters.pivotBy}
            onChange={handleFilterChange}
            options={PIVOT_OPTIONS}
            className="w-40"
          />
          <Button onClick={handleExport}>
            <DownloadIcon />
            엑셀 다운로드
          </Button>
        </div>
      </Card>

      {/* 요약 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center">
          <p className="text-sm text-slate-500 mb-1">총 예산</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(summary.totalBudget)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-slate-500 mb-1">총 지출</p>
          <p className="text-2xl font-bold text-success">{formatCurrency(summary.totalExpense)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-slate-500 mb-1">잔여</p>
          <p className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-slate-700' : 'text-accent'}`}>
            {formatCurrency(summary.balance)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-slate-500 mb-1">집행률</p>
          <p className={`text-2xl font-bold ${getRateColor(summary.rate)}`}>
            {formatPercent(summary.rate)}
          </p>
        </Card>
      </div>

      {/* 차트 영역 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 바 차트 */}
        <Card title={`${PIVOT_OPTIONS.find(p => p.value === filters.pivotBy)?.label} 예산 vs 실적`}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pivotData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis 
                  type="number" 
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `${(v / 10000000).toFixed(0)}천만`}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  width={80}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="budget" name="예산" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                <Bar dataKey="expense" name="실적" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 파이 차트 */}
        <Card title="지출 비중">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 상세 테이블 */}
      <Card title="상세 현황" subtitle={`${pivotData.length}건`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  {PIVOT_OPTIONS.find(p => p.value === filters.pivotBy)?.label.replace('별', '')}
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">예산</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">실적</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">차이</th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">달성률</th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">비중</th>
              </tr>
            </thead>
            <tbody>
              {pivotData.map((row, idx) => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{formatNumber(row.budget)}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{formatNumber(row.expense)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${row.diff >= 0 ? 'text-success' : 'text-accent'}`}>
                    {row.diff >= 0 ? '+' : ''}{formatNumber(row.diff)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRateBg(row.rate)} ${getRateColor(row.rate)}`}>
                      {row.rate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">
                    {summary.totalExpense > 0 ? ((row.expense / summary.totalExpense) * 100).toFixed(1) : 0}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-semibold">
                <td className="px-4 py-3 text-slate-800">합계</td>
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
                <td className="px-4 py-3 text-center text-slate-800">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  )
}

