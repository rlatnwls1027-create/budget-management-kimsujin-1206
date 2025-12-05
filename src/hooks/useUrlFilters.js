import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * URL 쿼리스트링과 필터 상태를 동기화하는 커스텀 훅
 * ?year=2025&months=1,2,3&depts=dept-1,dept-2&bizs=biz-1
 */
export function useUrlFilters(defaultFilters = {}) {
  const [searchParams, setSearchParams] = useSearchParams()
  
  // URL에서 필터 파싱
  const parseFiltersFromUrl = useCallback(() => {
    const year = searchParams.get('year') || defaultFilters.year || new Date().getFullYear().toString()
    const startMonth = searchParams.get('startMonth') || searchParams.get('sm') || defaultFilters.startMonth || '1'
    const endMonth = searchParams.get('endMonth') || searchParams.get('em') || defaultFilters.endMonth || '12'
    
    // 쉼표로 구분된 배열 파싱
    const deptsParam = searchParams.get('depts') || searchParams.get('departments') || ''
    const bizsParam = searchParams.get('bizs') || searchParams.get('businesses') || ''
    
    const departmentIds = deptsParam ? deptsParam.split(',').filter(Boolean) : (defaultFilters.departmentIds || [])
    const businessIds = bizsParam ? bizsParam.split(',').filter(Boolean) : (defaultFilters.businessIds || [])
    
    return {
      year,
      startMonth,
      endMonth,
      departmentIds,
      businessIds
    }
  }, [searchParams, defaultFilters])

  const [filters, setFiltersState] = useState(parseFiltersFromUrl)

  // URL 변경시 필터 업데이트
  useEffect(() => {
    setFiltersState(parseFiltersFromUrl())
  }, [parseFiltersFromUrl])

  // 필터 변경시 URL 업데이트
  const setFilters = useCallback((newFilters) => {
    const params = new URLSearchParams()
    
    // 기본값이 아닌 경우만 URL에 포함
    if (newFilters.year && newFilters.year !== new Date().getFullYear().toString()) {
      params.set('year', newFilters.year)
    } else if (newFilters.year) {
      params.set('year', newFilters.year)
    }
    
    if (newFilters.startMonth && newFilters.startMonth !== '1') {
      params.set('sm', newFilters.startMonth)
    }
    
    if (newFilters.endMonth && newFilters.endMonth !== '12') {
      params.set('em', newFilters.endMonth)
    }
    
    if (newFilters.departmentIds && newFilters.departmentIds.length > 0) {
      params.set('depts', newFilters.departmentIds.join(','))
    }
    
    if (newFilters.businessIds && newFilters.businessIds.length > 0) {
      params.set('bizs', newFilters.businessIds.join(','))
    }
    
    setSearchParams(params, { replace: true })
    setFiltersState(newFilters)
  }, [setSearchParams])

  // URL 초기화
  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams())
    setFiltersState({
      year: new Date().getFullYear().toString(),
      startMonth: '1',
      endMonth: '12',
      departmentIds: [],
      businessIds: []
    })
  }, [setSearchParams])

  // 현재 URL 복사용 문자열 생성
  const getShareUrl = useCallback(() => {
    const url = new URL(window.location.href)
    return url.toString()
  }, [])

  // URL 복사
  const copyShareUrl = useCallback(async () => {
    const url = getShareUrl()
    try {
      await navigator.clipboard.writeText(url)
      return true
    } catch (err) {
      console.error('URL 복사 실패:', err)
      return false
    }
  }, [getShareUrl])

  return {
    filters,
    setFilters,
    resetFilters,
    getShareUrl,
    copyShareUrl,
    searchParams
  }
}

/**
 * 보고서 페이지용 URL 필터 훅
 */
export function useReportUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  
  const parseFilters = useCallback(() => {
    return {
      year: searchParams.get('year') || new Date().getFullYear().toString(),
      period: searchParams.get('period') || 'year',
      pivotBy: searchParams.get('pivot') || 'department'
    }
  }, [searchParams])

  const [filters, setFiltersState] = useState(parseFilters)

  useEffect(() => {
    setFiltersState(parseFilters())
  }, [parseFilters])

  const setFilters = useCallback((newFilters) => {
    const params = new URLSearchParams()
    
    if (newFilters.year) params.set('year', newFilters.year)
    if (newFilters.period && newFilters.period !== 'year') params.set('period', newFilters.period)
    if (newFilters.pivotBy && newFilters.pivotBy !== 'department') params.set('pivot', newFilters.pivotBy)
    
    setSearchParams(params, { replace: true })
    setFiltersState(newFilters)
  }, [setSearchParams])

  return { filters, setFilters }
}

