// 숫자를 한국식 통화 형식으로 변환
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '-'
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0
  }).format(amount)
}

// 숫자를 콤마 형식으로 변환
export function formatNumber(num) {
  if (num === null || num === undefined) return '-'
  return new Intl.NumberFormat('ko-KR').format(num)
}

// 퍼센트 형식으로 변환
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '-'
  return `${value.toFixed(decimals)}%`
}

// 날짜 형식 변환 (YYYY-MM-DD)
export function formatDate(date) {
  if (!date) return '-'
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 연월 형식 변환 (YYYY년 MM월)
export function formatYearMonth(year, month) {
  return `${year}년 ${String(month).padStart(2, '0')}월`
}

// 금액을 억/만원 단위로 변환
export function formatAmountShort(amount) {
  if (amount === null || amount === undefined) return '-'
  
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(1)}억`
  } else if (amount >= 10000) {
    return `${Math.floor(amount / 10000).toLocaleString()}만`
  }
  return formatNumber(amount)
}

// ID 생성
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// 연도 목록 생성
export function getYearOptions(startYear = 2020) {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let year = currentYear + 1; year >= startYear; year--) {
    years.push({ value: year, label: `${year}년` })
  }
  return years
}

// 월 목록 생성
export function getMonthOptions() {
  const months = []
  for (let month = 1; month <= 12; month++) {
    months.push({ value: month, label: `${month}월` })
  }
  return months
}

// 입력값을 숫자로 변환 (콤마 제거)
export function parseNumber(str) {
  if (typeof str === 'number') return str
  if (!str) return 0
  return parseInt(String(str).replace(/,/g, ''), 10) || 0
}

// 집행률 계산
export function calculateExecutionRate(actual, planned) {
  if (!planned || planned === 0) return 0
  return (actual / planned) * 100
}

