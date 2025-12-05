/**
 * 예산 수정 이력 관리 유틸리티
 */

import { generateId } from './format'

/**
 * 예산 수정 이력 생성
 * @param {Object} options
 * @param {string} options.budgetId - 예산 ID
 * @param {number} options.previousAmount - 이전 금액
 * @param {number} options.newAmount - 새 금액
 * @param {string} options.modifiedBy - 수정자 ID
 * @returns {Object} 이력 객체
 */
export function createBudgetHistory({ budgetId, previousAmount, newAmount, modifiedBy }) {
  return {
    id: generateId('history'),
    budgetId,
    previousAmount,
    newAmount,
    changeAmount: newAmount - previousAmount,
    changePercent: previousAmount > 0 
      ? ((newAmount - previousAmount) / previousAmount * 100).toFixed(1)
      : 0,
    modifiedAt: new Date().toISOString(),
    modifiedBy
  }
}

/**
 * 이력 목록에서 특정 예산의 이력 조회
 * @param {Array} histories - 전체 이력 목록
 * @param {string} budgetId - 예산 ID
 * @returns {Array} 해당 예산의 이력 목록 (최신순)
 */
export function getBudgetHistories(histories, budgetId) {
  return histories
    .filter(h => h.budgetId === budgetId)
    .sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt))
}

/**
 * 특정 기간의 수정 이력 조회
 * @param {Array} histories - 전체 이력 목록
 * @param {Date} startDate - 시작일
 * @param {Date} endDate - 종료일
 * @returns {Array} 기간 내 이력 목록
 */
export function getHistoriesByPeriod(histories, startDate, endDate) {
  return histories.filter(h => {
    const modifiedDate = new Date(h.modifiedAt)
    return modifiedDate >= startDate && modifiedDate <= endDate
  })
}

/**
 * 수정 이력 통계
 * @param {Array} histories - 이력 목록
 * @returns {Object} 통계 정보
 */
export function getHistoryStats(histories) {
  if (histories.length === 0) {
    return {
      totalChanges: 0,
      increases: 0,
      decreases: 0,
      totalIncreaseAmount: 0,
      totalDecreaseAmount: 0,
      netChange: 0
    }
  }

  const increases = histories.filter(h => h.changeAmount > 0)
  const decreases = histories.filter(h => h.changeAmount < 0)

  return {
    totalChanges: histories.length,
    increases: increases.length,
    decreases: decreases.length,
    totalIncreaseAmount: increases.reduce((sum, h) => sum + h.changeAmount, 0),
    totalDecreaseAmount: Math.abs(decreases.reduce((sum, h) => sum + h.changeAmount, 0)),
    netChange: histories.reduce((sum, h) => sum + h.changeAmount, 0)
  }
}

/**
 * 이력을 표 형식 데이터로 변환
 * @param {Array} histories - 이력 목록
 * @param {Function} getUserName - 사용자 ID로 이름 조회하는 함수
 * @returns {Array} 테이블 데이터
 */
export function formatHistoriesForTable(histories, getUserName) {
  return histories.map(h => ({
    ...h,
    modifierName: getUserName ? getUserName(h.modifiedBy) : h.modifiedBy,
    formattedDate: new Date(h.modifiedAt).toLocaleString('ko-KR'),
    changeType: h.changeAmount > 0 ? '증액' : h.changeAmount < 0 ? '감액' : '변동없음'
  }))
}

