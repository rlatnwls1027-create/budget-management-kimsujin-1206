const iconColors = {
  blue: 'bg-primary/10 text-primary',
  red: 'bg-accent/10 text-accent',
  green: 'bg-success/10 text-success',
  amber: 'bg-warning/10 text-warning'
}

const TrendUp = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M7 14l5-5 5 5H7z" />
  </svg>
)

const TrendDown = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M7 10l5 5 5-5H7z" />
  </svg>
)

const TrendFlat = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M4 12h16v2H4z" />
  </svg>
)

export default function KPICard({
  title,
  value,
  subValue,
  icon: Icon,
  color = 'blue',
  trend,
  trendValue,
  previousValue,
  loading = false
}) {
  // 증감률 계산
  const calculateTrend = () => {
    if (trend !== undefined) return trend
    if (previousValue !== undefined && previousValue !== 0) {
      const currentNum = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]/g, '')) : value
      return ((currentNum - previousValue) / Math.abs(previousValue)) * 100
    }
    return null
  }

  const trendPercent = calculateTrend()
  
  const getTrendDisplay = () => {
    if (trendPercent === null || trendPercent === undefined) return null
    
    const absPercent = Math.abs(trendPercent).toFixed(1)
    
    if (trendPercent > 0.5) {
      return {
        icon: <TrendUp />,
        text: `${absPercent}%`,
        color: 'text-success',
        bgColor: 'bg-success/10',
        label: '증가'
      }
    } else if (trendPercent < -0.5) {
      return {
        icon: <TrendDown />,
        text: `${absPercent}%`,
        color: 'text-accent',
        bgColor: 'bg-accent/10',
        label: '감소'
      }
    } else {
      return {
        icon: <TrendFlat />,
        text: '0%',
        color: 'text-slate-500',
        bgColor: 'bg-slate-100',
        label: '유지'
      }
    }
  }

  const trendDisplay = getTrendDisplay()

  if (loading) {
    return (
      <div className="bg-white rounded-card shadow-card p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-20 mb-3"></div>
          <div className="h-8 bg-slate-200 rounded w-32 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-24"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-card shadow-card p-6 card-hover group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-800 group-hover:text-primary transition-colors">
            {value}
          </p>
          {subValue && (
            <p className="text-sm text-slate-500 mt-1">{subValue}</p>
          )}
          
          {/* 증감률 표시 */}
          {trendDisplay && (
            <div className="flex items-center gap-2 mt-3">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${trendDisplay.bgColor}`}>
                <span className={trendDisplay.color}>{trendDisplay.icon}</span>
                <span className={`text-sm font-semibold ${trendDisplay.color}`}>
                  {trendValue || trendDisplay.text}
                </span>
              </div>
              <span className="text-xs text-slate-400">전월 대비</span>
            </div>
          )}
        </div>
        
        {Icon && (
          <div className={`p-3 rounded-card ${iconColors[color]} 
                         group-hover:scale-110 transition-transform duration-200`}>
            <Icon />
          </div>
        )}
      </div>
    </div>
  )
}

// 기본 아이콘들
export const BudgetIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

export const ExpenseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

export const BalanceIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
  </svg>
)

export const RateIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)
