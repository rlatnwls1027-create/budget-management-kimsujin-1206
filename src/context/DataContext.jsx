import { createContext, useState, useEffect, useCallback } from 'react'
import { getOrCreateBin, fetchData, saveData } from '../utils/api'
import { generateId } from '../utils/format'
import { createBudgetHistory } from '../utils/history'

export const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [data, setData] = useState({
    users: [],
    departments: [],
    businesses: [],
    accounts: [],
    budgets: [],
    expenses: [],
    feedbacks: [],
    budgetHistories: []
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // 초기 데이터 로드
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await getOrCreateBin()
      if (result && result.data) {
        setData({
          ...result.data,
          feedbacks: result.data.feedbacks || [],
          budgetHistories: result.data.budgetHistories || []
        })
      }
    } catch (err) {
      setError('데이터를 불러오는데 실패했습니다.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 데이터 저장
  const persistData = useCallback(async (newData) => {
    setSaving(true)
    try {
      await saveData(newData)
    } catch (err) {
      console.error('저장 실패:', err)
    } finally {
      setSaving(false)
    }
  }, [])

  // 부서 CRUD
  const addDepartment = useCallback(async (department) => {
    const newDept = { ...department, id: generateId('dept') }
    const newData = { ...data, departments: [...data.departments, newDept] }
    setData(newData)
    await persistData(newData)
    return newDept
  }, [data, persistData])

  const updateDepartment = useCallback(async (id, updates) => {
    const newDepartments = data.departments.map(d => 
      d.id === id ? { ...d, ...updates } : d
    )
    const newData = { ...data, departments: newDepartments }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteDepartment = useCallback(async (id) => {
    const newDepartments = data.departments.filter(d => d.id !== id)
    const newData = { ...data, departments: newDepartments }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  // 사업구분 CRUD
  const addBusiness = useCallback(async (business) => {
    const newBiz = { ...business, id: generateId('biz') }
    const newData = { ...data, businesses: [...data.businesses, newBiz] }
    setData(newData)
    await persistData(newData)
    return newBiz
  }, [data, persistData])

  const updateBusiness = useCallback(async (id, updates) => {
    const newBusinesses = data.businesses.map(b => 
      b.id === id ? { ...b, ...updates } : b
    )
    const newData = { ...data, businesses: newBusinesses }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteBusiness = useCallback(async (id) => {
    const newBusinesses = data.businesses.filter(b => b.id !== id)
    const newData = { ...data, businesses: newBusinesses }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  // 계정과목 CRUD
  const addAccount = useCallback(async (account) => {
    const newAcc = { ...account, id: generateId('acc') }
    const newData = { ...data, accounts: [...data.accounts, newAcc] }
    setData(newData)
    await persistData(newData)
    return newAcc
  }, [data, persistData])

  const updateAccount = useCallback(async (id, updates) => {
    const newAccounts = data.accounts.map(a => 
      a.id === id ? { ...a, ...updates } : a
    )
    const newData = { ...data, accounts: newAccounts }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteAccount = useCallback(async (id) => {
    const newAccounts = data.accounts.filter(a => a.id !== id)
    const newData = { ...data, accounts: newAccounts }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  // 예산 CRUD (수정 이력 포함)
  const addBudget = useCallback(async (budget) => {
    const newBudget = { 
      ...budget, 
      id: generateId('budget'),
      createdAt: new Date().toISOString()
    }
    const newData = { ...data, budgets: [...data.budgets, newBudget] }
    setData(newData)
    await persistData(newData)
    return newBudget
  }, [data, persistData])

  const updateBudget = useCallback(async (id, updates, modifiedBy = null) => {
    const existingBudget = data.budgets.find(b => b.id === id)
    let newHistories = data.budgetHistories
    
    // 금액이 변경되었으면 이력 생성
    if (existingBudget && updates.plannedAmount !== undefined && 
        existingBudget.plannedAmount !== updates.plannedAmount) {
      const history = createBudgetHistory({
        budgetId: id,
        previousAmount: existingBudget.plannedAmount,
        newAmount: updates.plannedAmount,
        modifiedBy: modifiedBy || updates.createdBy
      })
      newHistories = [...data.budgetHistories, history]
    }

    const newBudgets = data.budgets.map(b => 
      b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
    )
    const newData = { ...data, budgets: newBudgets, budgetHistories: newHistories }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteBudget = useCallback(async (id) => {
    const newBudgets = data.budgets.filter(b => b.id !== id)
    // 관련 이력도 삭제
    const newHistories = data.budgetHistories.filter(h => h.budgetId !== id)
    const newData = { ...data, budgets: newBudgets, budgetHistories: newHistories }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  // 예산 이력 조회
  const getBudgetHistory = useCallback((budgetId) => {
    return data.budgetHistories
      .filter(h => h.budgetId === budgetId)
      .sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt))
  }, [data.budgetHistories])

  // 지출 CRUD
  const addExpense = useCallback(async (expense) => {
    const newExpense = { 
      ...expense, 
      id: generateId('expense'),
      createdAt: new Date().toISOString()
    }
    const newData = { ...data, expenses: [...data.expenses, newExpense] }
    setData(newData)
    await persistData(newData)
    return newExpense
  }, [data, persistData])

  const updateExpense = useCallback(async (id, updates) => {
    const newExpenses = data.expenses.map(e => 
      e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e
    )
    const newData = { ...data, expenses: newExpenses }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteExpense = useCallback(async (id) => {
    const newExpenses = data.expenses.filter(e => e.id !== id)
    const newData = { ...data, expenses: newExpenses }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  // 피드백 CRUD
  const addFeedback = useCallback(async (feedback) => {
    const newFeedback = {
      ...feedback,
      id: generateId('feedback'),
      isRead: false,
      createdAt: new Date().toISOString()
    }
    const newData = { ...data, feedbacks: [...data.feedbacks, newFeedback] }
    setData(newData)
    await persistData(newData)
    return newFeedback
  }, [data, persistData])

  const updateFeedback = useCallback(async (id, updates) => {
    const newFeedbacks = data.feedbacks.map(f =>
      f.id === id ? { ...f, ...updates } : f
    )
    const newData = { ...data, feedbacks: newFeedbacks }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const deleteFeedback = useCallback(async (id) => {
    const newFeedbacks = data.feedbacks.filter(f => f.id !== id)
    const newData = { ...data, feedbacks: newFeedbacks }
    setData(newData)
    await persistData(newData)
  }, [data, persistData])

  const markFeedbackAsRead = useCallback(async (id) => {
    await updateFeedback(id, { isRead: true })
  }, [updateFeedback])

  const getUnreadFeedbackCount = useCallback((departmentId) => {
    return data.feedbacks.filter(f => 
      f.targetDepartmentId === departmentId && !f.isRead
    ).length
  }, [data.feedbacks])

  const getFeedbacksByDepartment = useCallback((departmentId) => {
    return data.feedbacks
      .filter(f => f.targetDepartmentId === departmentId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [data.feedbacks])

  // 조회 헬퍼
  const getDepartmentName = useCallback((id) => {
    return data.departments.find(d => d.id === id)?.name || '-'
  }, [data.departments])

  const getBusinessName = useCallback((id) => {
    return data.businesses.find(b => b.id === id)?.name || '-'
  }, [data.businesses])

  const getAccountName = useCallback((id) => {
    return data.accounts.find(a => a.id === id)?.name || '-'
  }, [data.accounts])

  const getUserName = useCallback((id) => {
    return data.users.find(u => u.id === id)?.name || '-'
  }, [data.users])

  const value = {
    // 데이터
    ...data,
    loading,
    saving,
    error,
    
    // 데이터 새로고침
    loadData,
    
    // 부서 CRUD
    addDepartment,
    updateDepartment,
    deleteDepartment,
    
    // 사업구분 CRUD
    addBusiness,
    updateBusiness,
    deleteBusiness,
    
    // 계정과목 CRUD
    addAccount,
    updateAccount,
    deleteAccount,
    
    // 예산 CRUD
    addBudget,
    updateBudget,
    deleteBudget,
    getBudgetHistory,
    
    // 지출 CRUD
    addExpense,
    updateExpense,
    deleteExpense,
    
    // 피드백 CRUD
    addFeedback,
    updateFeedback,
    deleteFeedback,
    markFeedbackAsRead,
    getUnreadFeedbackCount,
    getFeedbacksByDepartment,
    
    // 헬퍼
    getDepartmentName,
    getBusinessName,
    getAccountName,
    getUserName
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}
