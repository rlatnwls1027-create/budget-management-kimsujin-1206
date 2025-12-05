import React, { useState, useMemo } from 'react'
import Card from '../common/Card'
import Button from '../common/Button'
import { formatNumber } from '../../utils/format'
import { exportToCSV } from '../../utils/export'

const SortUpIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
)

const SortDownIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
)

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

// 달성률에 따른 배경색 반환
const getRateColor = (rate) => {
  if (rate >= 100) return 'bg-blue-50 text-blue-700'
  if (rate >= 80) return 'bg-slate-50 text-slate-700'
  if (rate >= 50) return 'bg-amber-50 text-amber-700'
  return 'bg-red-50 text-red-700'
}

// 달성률에 따른 배지
const RateBadge = ({ rate }) => {
  const colorClass = getRateColor(rate)
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {rate.toFixed(1)}%
    </span>
  )
}

export default function CrossAnalysisTable({ 
  data, 
  accounts, 
  departments, 
  loading,
  year,
  startMonth,
  endMonth 
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })

  // 정렬 핸들러
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  // 정렬된 데이터
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data

    return [...data].sort((a, b) => {
      let aValue, bValue

      if (sortConfig.key === 'department') {
        aValue = a.departmentName
        bValue = b.departmentName
      } else if (sortConfig.key === 'totalRate') {
        aValue = a.totalPlanned > 0 ? (a.totalActual / a.totalPlanned) * 100 : 0
        bValue = b.totalPlanned > 0 ? (b.totalActual / b.totalPlanned) * 100 : 0
      } else if (sortConfig.key.includes('_rate')) {
        const accId = sortConfig.key.replace('_rate', '')
        const aAcc = a.accounts.find(acc => acc.accountId === accId)
        const bAcc = b.accounts.find(acc => acc.accountId === accId)
        aValue = aAcc?.planned > 0 ? (aAcc.actual / aAcc.planned) * 100 : 0
        bValue = bAcc?.planned > 0 ? (bAcc.actual / bAcc.planned) * 100 : 0
      } else {
        aValue = a[sortConfig.key] || 0
        bValue = b[sortConfig.key] || 0
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [data, sortConfig])

  // CSV 내보내기
  const handleExport = () => {
    const headers = ['부서', ...accounts.flatMap(acc => [
      `${acc.name}_계획`,
      `${acc.name}_실적`,
      `${acc.name}_차이`,
      `${acc.name}_달성률`
    ]), '합계_계획', '합계_실적', '합계_차이', '합계_달성률']

    const rows = sortedData.map(row => {
      const accData = accounts.flatMap(acc => {
        const accRow = row.accounts.find(a => a.accountId === acc.id)
        const planned = accRow?.planned || 0
        const actual = accRow?.actual || 0
        const diff = planned - actual
        const rate = planned > 0 ? ((actual / planned) * 100).toFixed(1) + '%' : '0%'
        return [planned, actual, diff, rate]
      })
      
      const totalDiff = row.totalPlanned - row.totalActual
      const totalRate = row.totalPlanned > 0 
        ? ((row.totalActual / row.totalPlanned) * 100).toFixed(1) + '%' 
        : '0%'
      
      return [row.departmentName, ...accData, row.totalPlanned, row.totalActual, totalDiff, totalRate]
    })

    const today = new Date()
    const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`
    const fileName = `예산현황_${year}_${startMonth}-${endMonth}_${dateStr}.csv`
    
    exportToCSV(headers, rows, fileName)
  }

  // 테이블 렌더링을 위한 헤더 설정
  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return null
    return sortConfig.direction === 'asc' ? <SortUpIcon /> : <SortDownIcon />
  }

  if (loading) {
    return (
      <Card title="교차분석표">
        <div className="h-60 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      </Card>
    )
  }

  return (
    <Card 
      title="교차분석표" 
      subtitle="부서별 × 계정과목별"
      action={
        <Button size="sm" variant="secondary" onClick={handleExport}>
          <DownloadIcon />
          CSV 내보내기
        </Button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              {/* 부서 헤더 */}
              <th 
                className="sticky left-0 bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 z-10"
                onClick={() => handleSort('department')}
              >
                <div className="flex items-center gap-1">
                  부서
                  {renderSortIcon('department')}
                </div>
              </th>
              
              {/* 계정과목별 헤더 */}
              {accounts.map(account => (
                <th 
                  key={account.id}
                  className="px-2 py-3 text-center font-semibold text-slate-700 border-l border-slate-100"
                  colSpan={4}
                >
                  <div className="flex flex-col items-center">
                    <span>{account.name}</span>
                    <span className="text-xs font-normal text-slate-400">
                      ({account.type === 'fixed' ? '고정' : '변동'})
                    </span>
                  </div>
                </th>
              ))}
              
              {/* 합계 헤더 */}
              <th 
                className="px-2 py-3 text-center font-semibold text-slate-700 border-l-2 border-slate-200 bg-slate-50"
                colSpan={4}
              >
                합계
              </th>
            </tr>
            
            {/* 서브 헤더 */}
            <tr className="border-b border-slate-200 bg-slate-50/50">
              <th className="sticky left-0 bg-slate-50 px-4 py-2 z-10"></th>
              {[...accounts, { id: 'total' }].map((acc, idx) => (
                <React.Fragment key={`sub-${acc.id}`}>
                  <th className={`px-2 py-2 text-xs text-slate-500 font-medium ${idx === accounts.length ? 'border-l-2 border-slate-200' : 'border-l border-slate-100'}`}>
                    계획
                  </th>
                  <th className="px-2 py-2 text-xs text-slate-500 font-medium">실적</th>
                  <th className="px-2 py-2 text-xs text-slate-500 font-medium">차이</th>
                  <th 
                    className="px-2 py-2 text-xs text-slate-500 font-medium cursor-pointer hover:text-primary"
                    onClick={() => handleSort(acc.id === 'total' ? 'totalRate' : `${acc.id}_rate`)}
                  >
                    <div className="flex items-center justify-center gap-1">
                      달성률
                      {renderSortIcon(acc.id === 'total' ? 'totalRate' : `${acc.id}_rate`)}
                    </div>
                  </th>
                </React.Fragment>
              ))}
            </tr>
          </thead>
          
          <tbody>
            {sortedData.map((row, rowIdx) => {
              const totalRate = row.totalPlanned > 0 
                ? (row.totalActual / row.totalPlanned) * 100 
                : 0
              
              return (
                <tr 
                  key={row.departmentId}
                  className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                >
                  {/* 부서명 */}
                  <td className="sticky left-0 bg-white px-4 py-3 font-medium text-slate-800 z-10">
                    {row.departmentName}
                  </td>
                  
                  {/* 계정과목별 데이터 */}
                  {accounts.map((account, accIdx) => {
                    const accData = row.accounts.find(a => a.accountId === account.id)
                    const planned = accData?.planned || 0
                    const actual = accData?.actual || 0
                    const diff = planned - actual
                    const rate = planned > 0 ? (actual / planned) * 100 : 0
                    
                    return (
                      <React.Fragment key={`${row.departmentId}-${account.id}`}>
                        <td className="px-2 py-3 text-right text-slate-600 border-l border-slate-100">
                          {formatNumber(planned)}
                        </td>
                        <td className="px-2 py-3 text-right text-slate-600">
                          {formatNumber(actual)}
                        </td>
                        <td className={`px-2 py-3 text-right ${diff >= 0 ? 'text-success' : 'text-accent'}`}>
                          {diff >= 0 ? '+' : ''}{formatNumber(diff)}
                        </td>
                        <td className="px-2 py-3 text-center">
                          <RateBadge rate={rate} />
                        </td>
                      </React.Fragment>
                    )
                  })}
                  
                  {/* 합계 */}
                  <td className="px-2 py-3 text-right font-medium text-slate-800 border-l-2 border-slate-200 bg-slate-50/30">
                    {formatNumber(row.totalPlanned)}
                  </td>
                  <td className="px-2 py-3 text-right font-medium text-slate-800 bg-slate-50/30">
                    {formatNumber(row.totalActual)}
                  </td>
                  <td className={`px-2 py-3 text-right font-medium bg-slate-50/30 ${row.totalPlanned - row.totalActual >= 0 ? 'text-success' : 'text-accent'}`}>
                    {row.totalPlanned - row.totalActual >= 0 ? '+' : ''}
                    {formatNumber(row.totalPlanned - row.totalActual)}
                  </td>
                  <td className="px-2 py-3 text-center bg-slate-50/30">
                    <RateBadge rate={totalRate} />
                  </td>
                </tr>
              )
            })}
          </tbody>
          
          {/* 전체 합계 */}
          <tfoot>
            <tr className="bg-slate-100 font-semibold">
              <td className="sticky left-0 bg-slate-100 px-4 py-3 text-slate-800 z-10">
                전체 합계
              </td>
              {accounts.map((account) => {
                const totalPlanned = sortedData.reduce((sum, row) => {
                  const acc = row.accounts.find(a => a.accountId === account.id)
                  return sum + (acc?.planned || 0)
                }, 0)
                const totalActual = sortedData.reduce((sum, row) => {
                  const acc = row.accounts.find(a => a.accountId === account.id)
                  return sum + (acc?.actual || 0)
                }, 0)
                const diff = totalPlanned - totalActual
                const rate = totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 0
                
                return (
                  <React.Fragment key={`footer-${account.id}`}>
                    <td className="px-2 py-3 text-right text-slate-800 border-l border-slate-200">
                      {formatNumber(totalPlanned)}
                    </td>
                    <td className="px-2 py-3 text-right text-slate-800">
                      {formatNumber(totalActual)}
                    </td>
                    <td className={`px-2 py-3 text-right ${diff >= 0 ? 'text-success' : 'text-accent'}`}>
                      {diff >= 0 ? '+' : ''}{formatNumber(diff)}
                    </td>
                    <td className="px-2 py-3 text-center">
                      <RateBadge rate={rate} />
                    </td>
                  </React.Fragment>
                )
              })}
              
              {/* 전체 총합계 */}
              {(() => {
                const grandPlanned = sortedData.reduce((sum, row) => sum + row.totalPlanned, 0)
                const grandActual = sortedData.reduce((sum, row) => sum + row.totalActual, 0)
                const grandDiff = grandPlanned - grandActual
                const grandRate = grandPlanned > 0 ? (grandActual / grandPlanned) * 100 : 0
                
                return (
                  <>
                    <td className="px-2 py-3 text-right text-slate-800 border-l-2 border-slate-200">
                      {formatNumber(grandPlanned)}
                    </td>
                    <td className="px-2 py-3 text-right text-slate-800">
                      {formatNumber(grandActual)}
                    </td>
                    <td className={`px-2 py-3 text-right ${grandDiff >= 0 ? 'text-success' : 'text-accent'}`}>
                      {grandDiff >= 0 ? '+' : ''}{formatNumber(grandDiff)}
                    </td>
                    <td className="px-2 py-3 text-center">
                      <RateBadge rate={grandRate} />
                    </td>
                  </>
                )
              })()}
            </tr>
          </tfoot>
        </table>
      </div>
      
      {/* 범례 */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs">
        <span className="text-slate-500">달성률:</span>
        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">100%↑</span>
        <span className="px-2 py-0.5 rounded-full bg-slate-50 text-slate-700">80%~100%</span>
        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">50%~80%</span>
        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700">50%↓</span>
      </div>
    </Card>
  )
}

