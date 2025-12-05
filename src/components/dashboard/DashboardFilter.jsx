import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../common/Button'
import Select from '../common/Select'
import { useJsonBin } from '../../hooks/useJsonBin'
import { getYearOptions, getMonthOptions } from '../../utils/format'

const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

const ChevronDownIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
)

const FilterIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
)

const ResetIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)

const ShareIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
)

const CopyIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
)

// 멀티셀렉트 컴포넌트
function MultiSelect({ label, options, value = [], onChange, placeholder = '전체 선택' }) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleOption = (optionValue) => {
    if (value.includes(optionValue)) {
      onChange(value.filter(v => v !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  const selectAll = () => {
    if (value.length === options.length) {
      onChange([])
    } else {
      onChange(options.map(o => o.value))
    }
  }

  const displayText = value.length === 0 
    ? placeholder 
    : value.length === options.length 
      ? '전체'
      : `${value.length}개 선택`

  return (
    <div className="relative" ref={ref}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 border border-slate-200 rounded-card bg-white
                   text-left text-slate-800 flex items-center justify-between
                   hover:border-slate-300 transition-colors"
      >
        <span className={value.length === 0 ? 'text-slate-400' : ''}>
          {displayText}
        </span>
        <ChevronDownIcon />
      </button>
      
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-card shadow-lg max-h-60 overflow-y-auto">
          <button
            type="button"
            onClick={selectAll}
            className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
          >
            <div className={`w-4 h-4 border rounded flex items-center justify-center
              ${value.length === options.length ? 'bg-primary border-primary text-white' : 'border-slate-300'}`}>
              {value.length === options.length && <CheckIcon />}
            </div>
            <span className="font-medium">전체 선택</span>
          </button>
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleOption(option.value)}
              className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2"
            >
              <div className={`w-4 h-4 border rounded flex items-center justify-center
                ${value.includes(option.value) ? 'bg-primary border-primary text-white' : 'border-slate-300'}`}>
                {value.includes(option.value) && <CheckIcon />}
              </div>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function DashboardFilter({ onFilterChange }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { departments, businesses } = useJsonBin()
  const [copied, setCopied] = useState(false)
  
  // URL에서 초기값 읽기
  const [filters, setFilters] = useState(() => {
    const year = searchParams.get('year') || new Date().getFullYear().toString()
    const startMonth = searchParams.get('sm') || searchParams.get('startMonth') || '1'
    const endMonth = searchParams.get('em') || searchParams.get('endMonth') || '12'
    const deptIds = (searchParams.get('depts') || searchParams.get('departments'))?.split(',').filter(Boolean) || []
    const bizIds = (searchParams.get('bizs') || searchParams.get('businesses'))?.split(',').filter(Boolean) || []
    
    return {
      year,
      startMonth,
      endMonth,
      departmentIds: deptIds,
      businessIds: bizIds
    }
  })

  const [isExpanded, setIsExpanded] = useState(false)

  // 옵션 데이터
  const departmentOptions = departments.map(d => ({ value: d.id, label: d.name }))
  const businessOptions = businesses.map(b => ({ value: b.id, label: b.name }))

  const handleChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  // URL 업데이트 함수
  const updateUrl = (filterData) => {
    const params = new URLSearchParams()
    params.set('year', filterData.year)
    
    if (filterData.startMonth !== '1') {
      params.set('sm', filterData.startMonth)
    }
    if (filterData.endMonth !== '12') {
      params.set('em', filterData.endMonth)
    }
    if (filterData.departmentIds.length > 0) {
      params.set('depts', filterData.departmentIds.join(','))
    }
    if (filterData.businessIds.length > 0) {
      params.set('bizs', filterData.businessIds.join(','))
    }
    setSearchParams(params, { replace: true })
  }

  const handleApply = () => {
    updateUrl(filters)
    onFilterChange?.(filters)
  }

  const handleReset = () => {
    const defaultFilters = {
      year: new Date().getFullYear().toString(),
      startMonth: '1',
      endMonth: '12',
      departmentIds: [],
      businessIds: []
    }
    setFilters(defaultFilters)
    setSearchParams(new URLSearchParams())
    onFilterChange?.(defaultFilters)
  }

  // URL 공유
  const handleCopyUrl = async () => {
    // 현재 필터로 URL 업데이트
    updateUrl(filters)
    
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('URL 복사 실패:', err)
    }
  }

  // 초기 로드시 필터 적용
  useEffect(() => {
    onFilterChange?.(filters)
  }, [])

  // URL 변경 감지
  useEffect(() => {
    const year = searchParams.get('year') || new Date().getFullYear().toString()
    const startMonth = searchParams.get('sm') || searchParams.get('startMonth') || '1'
    const endMonth = searchParams.get('em') || searchParams.get('endMonth') || '12'
    const deptIds = (searchParams.get('depts') || searchParams.get('departments'))?.split(',').filter(Boolean) || []
    const bizIds = (searchParams.get('bizs') || searchParams.get('businesses'))?.split(',').filter(Boolean) || []
    
    const newFilters = {
      year,
      startMonth,
      endMonth,
      departmentIds: deptIds,
      businessIds: bizIds
    }
    
    setFilters(newFilters)
  }, [searchParams])

  return (
    <div className="bg-white rounded-card shadow-card mb-6 overflow-hidden">
      {/* 필터 헤더 */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <FilterIcon />
          <span className="font-semibold text-slate-800">필터</span>
          {(filters.departmentIds.length > 0 || filters.businessIds.length > 0) && (
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
              {filters.departmentIds.length + filters.businessIds.length}개 적용
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">
            {filters.year}년 {filters.startMonth}~{filters.endMonth}월
          </span>
          <ChevronDownIcon />
        </div>
      </button>

      {/* 필터 본문 */}
      {isExpanded && (
        <div className="px-6 pb-6 border-t border-slate-100 pt-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 연도 선택 */}
            <Select
              label="연도"
              value={filters.year}
              onChange={(e) => handleChange('year', e.target.value)}
              options={getYearOptions()}
            />
            
            {/* 시작월 */}
            <Select
              label="시작월"
              value={filters.startMonth}
              onChange={(e) => handleChange('startMonth', e.target.value)}
              options={getMonthOptions()}
            />
            
            {/* 종료월 */}
            <Select
              label="종료월"
              value={filters.endMonth}
              onChange={(e) => handleChange('endMonth', e.target.value)}
              options={getMonthOptions()}
            />
            
            {/* 부서 멀티셀렉트 */}
            <MultiSelect
              label="부서"
              options={departmentOptions}
              value={filters.departmentIds}
              onChange={(value) => handleChange('departmentIds', value)}
              placeholder="전체 부서"
            />
            
            {/* 사업구분 멀티셀렉트 */}
            <MultiSelect
              label="사업구분"
              options={businessOptions}
              value={filters.businessIds}
              onChange={(value) => handleChange('businessIds', value)}
              placeholder="전체 사업"
            />
          </div>
          
          {/* 버튼 영역 */}
          <div className="flex justify-between items-center gap-3 mt-4 pt-4 border-t border-slate-100">
            {/* URL 공유 */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleCopyUrl}
              className={copied ? 'text-success' : ''}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'URL 복사됨!' : 'URL 공유'}
            </Button>
            
            <div className="flex gap-3">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <ResetIcon />
                초기화
              </Button>
              <Button size="sm" onClick={handleApply}>
                적용
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
