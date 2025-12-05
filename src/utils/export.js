/**
 * CSV 내보내기 유틸리티
 * - 한글 깨짐 방지를 위한 BOM 추가
 * - 특수문자 이스케이프 처리
 */

/**
 * 배열 데이터를 CSV 파일로 다운로드
 * @param {string[]} headers - 헤더 배열
 * @param {any[][]} rows - 데이터 행 배열
 * @param {string} fileName - 파일명 (기본값: export.csv)
 */
export function exportToCSV(headers, rows, fileName = 'export.csv') {
  // CSV 문자열 생성
  const csvContent = generateCSVContent(headers, rows)
  
  // BOM 추가 (UTF-8 with BOM)
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  
  // 다운로드 실행
  downloadBlob(blob, fileName)
}

/**
 * CSV 컨텐츠 문자열 생성
 * @param {string[]} headers - 헤더 배열
 * @param {any[][]} rows - 데이터 행 배열
 * @returns {string} CSV 형식 문자열
 */
function generateCSVContent(headers, rows) {
  const escapedHeaders = headers.map(escapeCSVField)
  const headerLine = escapedHeaders.join(',')
  
  const dataLines = rows.map(row => {
    return row.map(escapeCSVField).join(',')
  })
  
  return [headerLine, ...dataLines].join('\n')
}

/**
 * CSV 필드 이스케이프 처리
 * - 쉼표, 큰따옴표, 줄바꿈 포함시 따옴표로 감싸기
 * - 큰따옴표는 두 개로 이스케이프
 * @param {any} field - 필드 값
 * @returns {string} 이스케이프된 필드
 */
function escapeCSVField(field) {
  if (field === null || field === undefined) {
    return ''
  }
  
  const str = String(field)
  
  // 쉼표, 큰따옴표, 줄바꿈 포함 여부 확인
  const needsQuoting = /[,"\n\r]/.test(str)
  
  if (needsQuoting) {
    // 큰따옴표 이스케이프 (두 개로)
    const escaped = str.replace(/"/g, '""')
    return `"${escaped}"`
  }
  
  return str
}

/**
 * Blob을 파일로 다운로드
 * @param {Blob} blob - Blob 객체
 * @param {string} fileName - 파일명
 */
function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  
  // 다운로드 트리거
  document.body.appendChild(link)
  link.click()
  
  // 정리
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 예산 현황 데이터를 CSV로 내보내기
 * @param {Object} options - 옵션
 * @param {Array} options.data - 데이터 배열
 * @param {number} options.year - 연도
 * @param {number} options.startMonth - 시작월
 * @param {number} options.endMonth - 종료월
 */
export function exportBudgetStatus({ data, year, startMonth, endMonth }) {
  const today = new Date()
  const dateStr = formatDateForFileName(today)
  const fileName = `예산현황_${year}_${startMonth}-${endMonth}_${dateStr}.csv`
  
  const headers = [
    '부서',
    '사업구분',
    '계정과목',
    '예산(계획)',
    '실적(집행)',
    '잔여',
    '집행률(%)'
  ]
  
  const rows = data.map(item => [
    item.departmentName,
    item.businessName,
    item.accountName,
    item.planned,
    item.actual,
    item.planned - item.actual,
    item.planned > 0 ? ((item.actual / item.planned) * 100).toFixed(1) : '0'
  ])
  
  exportToCSV(headers, rows, fileName)
}

/**
 * 파일명용 날짜 포맷
 * @param {Date} date - 날짜 객체
 * @returns {string} YYYYMMDD 형식
 */
function formatDateForFileName(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

/**
 * 교차분석 테이블 데이터를 CSV로 내보내기
 * @param {Object} options - 옵션
 */
export function exportCrossAnalysis({ data, accounts, year, startMonth, endMonth }) {
  const today = new Date()
  const dateStr = formatDateForFileName(today)
  const fileName = `교차분석_${year}_${startMonth}-${endMonth}_${dateStr}.csv`
  
  // 헤더 생성
  const headers = [
    '부서',
    ...accounts.flatMap(acc => [
      `${acc.name}_계획`,
      `${acc.name}_실적`,
      `${acc.name}_차이`,
      `${acc.name}_달성률(%)`
    ]),
    '합계_계획',
    '합계_실적',
    '합계_차이',
    '합계_달성률(%)'
  ]
  
  // 데이터 행 생성
  const rows = data.map(row => {
    const accountData = accounts.flatMap(acc => {
      const accData = row.accounts.find(a => a.accountId === acc.id)
      const planned = accData?.planned || 0
      const actual = accData?.actual || 0
      const diff = planned - actual
      const rate = planned > 0 ? ((actual / planned) * 100).toFixed(1) : '0'
      return [planned, actual, diff, rate]
    })
    
    const totalDiff = row.totalPlanned - row.totalActual
    const totalRate = row.totalPlanned > 0 
      ? ((row.totalActual / row.totalPlanned) * 100).toFixed(1) 
      : '0'
    
    return [
      row.departmentName,
      ...accountData,
      row.totalPlanned,
      row.totalActual,
      totalDiff,
      totalRate
    ]
  })
  
  exportToCSV(headers, rows, fileName)
}

