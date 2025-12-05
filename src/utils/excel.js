/**
 * 엑셀 내보내기 유틸리티 (xlsx 라이브러리 사용)
 * - 헤더 배경색
 * - 숫자 천단위 콤마
 * - 퍼센트 % 표시
 * - 열 너비 자동 조정
 */

import * as XLSX from 'xlsx'

/**
 * 데이터를 엑셀 파일로 내보내기
 * @param {Object} options
 * @param {string[]} options.headers - 헤더 배열
 * @param {any[][]} options.rows - 데이터 행 배열
 * @param {string} options.fileName - 파일명 (확장자 제외)
 * @param {string} options.sheetName - 시트명
 * @param {string} options.title - 제목 (첫 번째 행에 표시)
 */
export function exportToExcel({ headers, rows, fileName, sheetName = 'Sheet1', title = '' }) {
  // 워크북 생성
  const wb = XLSX.utils.book_new()
  
  // 데이터 배열 생성
  const data = []
  
  // 제목이 있으면 추가
  if (title) {
    data.push([title])
    data.push([]) // 빈 행
  }
  
  // 헤더 추가
  data.push(headers)
  
  // 데이터 행 추가
  rows.forEach(row => {
    data.push(row)
  })
  
  // 워크시트 생성
  const ws = XLSX.utils.aoa_to_sheet(data)
  
  // 열 너비 자동 조정
  const colWidths = calculateColumnWidths(headers, rows)
  ws['!cols'] = colWidths.map(w => ({ wch: w }))
  
  // 헤더 행 인덱스 (제목이 있으면 2, 없으면 0)
  const headerRowIdx = title ? 2 : 0
  
  // 스타일 적용 (xlsx 라이브러리 기본 기능으로는 스타일 제한적)
  // xlsx-style 또는 exceljs 사용시 더 많은 스타일 적용 가능
  
  // 워크북에 시트 추가
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  
  // 파일 다운로드
  const today = new Date()
  const dateStr = formatDateForFileName(today)
  const fullFileName = `${fileName}_${dateStr}.xlsx`
  
  XLSX.writeFile(wb, fullFileName)
}

/**
 * 여러 시트를 포함한 엑셀 파일 내보내기
 * @param {Object} options
 * @param {Array} options.sheets - 시트 배열 [{name, headers, rows}]
 * @param {string} options.fileName - 파일명
 */
export function exportMultiSheetExcel({ sheets, fileName }) {
  const wb = XLSX.utils.book_new()
  
  sheets.forEach(sheet => {
    const data = [sheet.headers, ...sheet.rows]
    const ws = XLSX.utils.aoa_to_sheet(data)
    
    // 열 너비 자동 조정
    const colWidths = calculateColumnWidths(sheet.headers, sheet.rows)
    ws['!cols'] = colWidths.map(w => ({ wch: w }))
    
    XLSX.utils.book_append_sheet(wb, ws, sheet.name)
  })
  
  const today = new Date()
  const dateStr = formatDateForFileName(today)
  XLSX.writeFile(wb, `${fileName}_${dateStr}.xlsx`)
}

/**
 * 열 너비 계산
 * @param {string[]} headers
 * @param {any[][]} rows
 * @returns {number[]}
 */
function calculateColumnWidths(headers, rows) {
  const widths = headers.map((h, idx) => {
    // 헤더 길이
    let maxWidth = getStringWidth(String(h))
    
    // 데이터 중 최대 길이 찾기
    rows.forEach(row => {
      const cellValue = row[idx]
      const cellWidth = getStringWidth(formatCellValue(cellValue))
      if (cellWidth > maxWidth) {
        maxWidth = cellWidth
      }
    })
    
    // 최소/최대 너비 제한
    return Math.min(Math.max(maxWidth + 2, 8), 50)
  })
  
  return widths
}

/**
 * 문자열 너비 계산 (한글 2, 영문/숫자 1)
 * @param {string} str
 * @returns {number}
 */
function getStringWidth(str) {
  let width = 0
  for (const char of str) {
    // 한글은 2, 그 외는 1
    width += char.match(/[가-힣]/) ? 2 : 1
  }
  return width
}

/**
 * 셀 값 포맷팅
 * @param {any} value
 * @returns {string}
 */
function formatCellValue(value) {
  if (value === null || value === undefined) return ''
  
  // 숫자면 천단위 콤마
  if (typeof value === 'number') {
    return value.toLocaleString('ko-KR')
  }
  
  return String(value)
}

/**
 * 파일명용 날짜 포맷
 * @param {Date} date
 * @returns {string}
 */
function formatDateForFileName(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

/**
 * 예산 보고서 전용 내보내기
 * @param {Object} options
 */
export function exportBudgetReport({ data, year, period, pivotBy, summary }) {
  const periodLabels = {
    q1: '1분기', q2: '2분기', q3: '3분기', q4: '4분기',
    h1: '상반기', h2: '하반기', year: '연간'
  }
  const pivotLabels = {
    department: '부서', account: '계정과목', business: '사업구분'
  }
  
  const headers = [pivotLabels[pivotBy], '예산', '실적', '차이', '달성률(%)', '비중(%)']
  
  const rows = data.map(d => [
    d.name,
    d.budget,
    d.expense,
    d.diff,
    d.rate.toFixed(1),
    summary.totalExpense > 0 ? ((d.expense / summary.totalExpense) * 100).toFixed(1) : '0'
  ])
  
  // 합계 행
  rows.push([
    '합계',
    summary.totalBudget,
    summary.totalExpense,
    summary.balance,
    summary.rate.toFixed(1),
    '100'
  ])
  
  exportToExcel({
    headers,
    rows,
    fileName: `예산보고서_${year}년_${periodLabels[period]}_${pivotLabels[pivotBy]}별`,
    sheetName: '예산보고서',
    title: `${year}년 ${periodLabels[period]} 예산 보고서 (${pivotLabels[pivotBy]}별)`
  })
}

/**
 * 교차분석 테이블 엑셀 내보내기
 */
export function exportCrossAnalysisExcel({ data, accounts, year, startMonth, endMonth }) {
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
  
  exportToExcel({
    headers,
    rows,
    fileName: `교차분석_${year}년_${startMonth}-${endMonth}월`,
    sheetName: '교차분석',
    title: `${year}년 ${startMonth}~${endMonth}월 교차분석표`
  })
}

