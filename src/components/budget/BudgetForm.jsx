import { useState, useEffect } from 'react'
import Card from '../common/Card'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { getYearOptions, getMonthOptions, parseNumber } from '../../utils/format'

export default function BudgetForm({ editingBudget, onSave, onCancel }) {
  const { departments, businesses, accounts, addBudget, updateBudget } = useJsonBin()
  const { user } = useAuth()
  
  const [formData, setFormData] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    departmentId: '',
    businessId: '',
    accountId: '',
    plannedAmount: ''
  })
  
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editingBudget) {
      setFormData({
        year: editingBudget.year,
        month: editingBudget.month,
        departmentId: editingBudget.departmentId,
        businessId: editingBudget.businessId,
        accountId: editingBudget.accountId,
        plannedAmount: editingBudget.plannedAmount.toString()
      })
    }
  }, [editingBudget])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.year) newErrors.year = '연도를 선택하세요'
    if (!formData.month) newErrors.month = '월을 선택하세요'
    if (!formData.departmentId) newErrors.departmentId = '부서를 선택하세요'
    if (!formData.businessId) newErrors.businessId = '사업구분을 선택하세요'
    if (!formData.accountId) newErrors.accountId = '계정과목을 선택하세요'
    if (!formData.plannedAmount) newErrors.plannedAmount = '계획금액을 입력하세요'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return
    
    setSaving(true)
    
    try {
      const budgetData = {
        year: parseInt(formData.year),
        month: parseInt(formData.month),
        departmentId: formData.departmentId,
        businessId: formData.businessId,
        accountId: formData.accountId,
        plannedAmount: parseNumber(formData.plannedAmount),
        createdBy: user?.id
      }

      if (editingBudget) {
        await updateBudget(editingBudget.id, budgetData)
      } else {
        await addBudget(budgetData)
      }
      
      // 폼 초기화
      setFormData({
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        departmentId: '',
        businessId: '',
        accountId: '',
        plannedAmount: ''
      })
      
      onSave?.()
    } catch (error) {
      console.error('저장 실패:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setFormData({
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      departmentId: '',
      businessId: '',
      accountId: '',
      plannedAmount: ''
    })
    setErrors({})
    onCancel?.()
  }

  const departmentOptions = departments.map(d => ({ value: d.id, label: d.name }))
  const businessOptions = businesses.map(b => ({ value: b.id, label: b.name }))
  const accountOptions = accounts.map(a => ({ value: a.id, label: `${a.name} (${a.type === 'fixed' ? '고정' : '변동'})` }))

  return (
    <Card title={editingBudget ? '예산 수정' : '예산 등록'}>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Select
            label="연도"
            name="year"
            value={formData.year}
            onChange={handleChange}
            options={getYearOptions()}
            error={errors.year}
            required
          />
          
          <Select
            label="월"
            name="month"
            value={formData.month}
            onChange={handleChange}
            options={getMonthOptions()}
            error={errors.month}
            required
          />
          
          <Select
            label="부서"
            name="departmentId"
            value={formData.departmentId}
            onChange={handleChange}
            options={departmentOptions}
            error={errors.departmentId}
            required
          />
          
          <Select
            label="사업구분"
            name="businessId"
            value={formData.businessId}
            onChange={handleChange}
            options={businessOptions}
            error={errors.businessId}
            required
          />
          
          <Select
            label="계정과목"
            name="accountId"
            value={formData.accountId}
            onChange={handleChange}
            options={accountOptions}
            error={errors.accountId}
            required
          />
          
          <Input
            label="계획금액"
            name="plannedAmount"
            type="number"
            value={formData.plannedAmount}
            onChange={handleChange}
            placeholder="금액을 입력하세요"
            error={errors.plannedAmount}
            required
          />
        </div>
        
        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="secondary" onClick={handleReset}>
            {editingBudget ? '취소' : '초기화'}
          </Button>
          <Button type="submit" loading={saving}>
            {editingBudget ? '수정' : '등록'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

