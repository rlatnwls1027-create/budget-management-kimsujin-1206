import { useState, useEffect, useRef } from 'react'
import Card from '../common/Card'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { getYearOptions, getMonthOptions, parseNumber, formatDate } from '../../utils/format'

const MAX_FILE_SIZE = 500 * 1024 // 500KB

const UploadIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
)

const FileIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

const RemoveIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
)

// 예산상태 옵션
const BUDGET_STATUS_OPTIONS = [
  { value: 'within', label: '예산내' },
  { value: 'over', label: '예산초과' },
  { value: 'outside', label: '예산외' }
]

export default function ExpenseForm({ editingExpense, onSave, onCancel, restrictDepartment = null }) {
  const { departments, businesses, accounts, addExpense, updateExpense } = useJsonBin()
  const { user } = useAuth()
  const fileInputRef = useRef(null)
  
  const [formData, setFormData] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    departmentId: restrictDepartment || '',
    businessId: '',
    accountId: '',
    projectName: '',
    vendor: '',
    actualAmount: '',
    memo: '',
    // 새로운 필드들
    contractStartDate: '',
    contractEndDate: '',
    calculationBasis: '',
    budgetStatus: 'within',
    attachment: null,
    attachmentName: ''
  })
  
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [fileError, setFileError] = useState('')

  useEffect(() => {
    if (editingExpense) {
      setFormData({
        year: editingExpense.year,
        month: editingExpense.month,
        departmentId: editingExpense.departmentId,
        businessId: editingExpense.businessId,
        accountId: editingExpense.accountId,
        projectName: editingExpense.projectName || '',
        vendor: editingExpense.vendor || '',
        actualAmount: editingExpense.actualAmount.toString(),
        memo: editingExpense.memo || '',
        contractStartDate: editingExpense.contractStartDate || '',
        contractEndDate: editingExpense.contractEndDate || '',
        calculationBasis: editingExpense.calculationBasis || '',
        budgetStatus: editingExpense.budgetStatus || 'within',
        attachment: editingExpense.attachment || null,
        attachmentName: editingExpense.attachmentName || ''
      })
    } else if (restrictDepartment) {
      setFormData(prev => ({ ...prev, departmentId: restrictDepartment }))
    }
  }, [editingExpense, restrictDepartment])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  // 파일 선택 핸들러
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    setFileError('')
    
    if (!file) return

    // 파일 크기 체크
    if (file.size > MAX_FILE_SIZE) {
      setFileError('파일 크기는 500KB를 초과할 수 없습니다.')
      return
    }

    // Base64 변환
    const reader = new FileReader()
    reader.onload = () => {
      setFormData(prev => ({
        ...prev,
        attachment: reader.result,
        attachmentName: file.name
      }))
    }
    reader.onerror = () => {
      setFileError('파일을 읽는 중 오류가 발생했습니다.')
    }
    reader.readAsDataURL(file)
  }

  // 파일 제거
  const handleRemoveFile = () => {
    setFormData(prev => ({
      ...prev,
      attachment: null,
      attachmentName: ''
    }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.year) newErrors.year = '연도를 선택하세요'
    if (!formData.month) newErrors.month = '월을 선택하세요'
    if (!formData.departmentId) newErrors.departmentId = '부서를 선택하세요'
    if (!formData.businessId) newErrors.businessId = '사업구분을 선택하세요'
    if (!formData.accountId) newErrors.accountId = '계정과목을 선택하세요'
    if (!formData.actualAmount) newErrors.actualAmount = '실적금액을 입력하세요'
    
    // 계약기간 검증
    if (formData.contractStartDate && formData.contractEndDate) {
      if (new Date(formData.contractStartDate) > new Date(formData.contractEndDate)) {
        newErrors.contractEndDate = '종료일은 시작일 이후여야 합니다'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return
    
    setSaving(true)
    
    try {
      const expenseData = {
        year: parseInt(formData.year),
        month: parseInt(formData.month),
        departmentId: formData.departmentId,
        businessId: formData.businessId,
        accountId: formData.accountId,
        projectName: formData.projectName,
        vendor: formData.vendor,
        actualAmount: parseNumber(formData.actualAmount),
        memo: formData.memo,
        contractStartDate: formData.contractStartDate || null,
        contractEndDate: formData.contractEndDate || null,
        calculationBasis: formData.calculationBasis,
        budgetStatus: formData.budgetStatus,
        attachment: formData.attachment,
        attachmentName: formData.attachmentName,
        createdBy: user?.id
      }

      if (editingExpense) {
        await updateExpense(editingExpense.id, expenseData)
      } else {
        await addExpense(expenseData)
      }
      
      // 폼 초기화
      resetForm()
      onSave?.()
    } catch (error) {
      console.error('저장 실패:', error)
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setFormData({
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      departmentId: restrictDepartment || '',
      businessId: '',
      accountId: '',
      projectName: '',
      vendor: '',
      actualAmount: '',
      memo: '',
      contractStartDate: '',
      contractEndDate: '',
      calculationBasis: '',
      budgetStatus: 'within',
      attachment: null,
      attachmentName: ''
    })
    setErrors({})
    setFileError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleReset = () => {
    resetForm()
    onCancel?.()
  }

  // restrictDepartment가 있으면 해당 부서만, 아니면 전체
  const departmentOptions = restrictDepartment
    ? departments.filter(d => d.id === restrictDepartment).map(d => ({ value: d.id, label: d.name }))
    : departments.map(d => ({ value: d.id, label: d.name }))
  
  const businessOptions = businesses.map(b => ({ value: b.id, label: b.name }))
  const accountOptions = accounts.map(a => ({ value: a.id, label: `${a.name} (${a.type === 'fixed' ? '고정' : '변동'})` }))

  return (
    <Card title={editingExpense ? '지출 수정' : '지출 등록'}>
      <form onSubmit={handleSubmit}>
        {/* 기본 정보 */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-100">
            기본 정보
          </h4>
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
              disabled={!!restrictDepartment}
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
              label="실적금액"
              name="actualAmount"
              type="number"
              value={formData.actualAmount}
              onChange={handleChange}
              placeholder="금액을 입력하세요"
              error={errors.actualAmount}
              required
            />
            
            <Input
              label="프로젝트명"
              name="projectName"
              value={formData.projectName}
              onChange={handleChange}
              placeholder="프로젝트명을 입력하세요"
            />
            
            <Input
              label="거래처"
              name="vendor"
              value={formData.vendor}
              onChange={handleChange}
              placeholder="거래처를 입력하세요"
            />

            <Select
              label="예산상태"
              name="budgetStatus"
              value={formData.budgetStatus}
              onChange={handleChange}
              options={BUDGET_STATUS_OPTIONS}
            />
          </div>
        </div>

        {/* 계약 정보 */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-100">
            계약 정보
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="계약 시작일"
              name="contractStartDate"
              type="date"
              value={formData.contractStartDate}
              onChange={handleChange}
            />
            
            <Input
              label="계약 종료일"
              name="contractEndDate"
              type="date"
              value={formData.contractEndDate}
              onChange={handleChange}
              error={errors.contractEndDate}
            />
          </div>
        </div>

        {/* 산정근거 */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-100">
            산정근거
          </h4>
          <div>
            <textarea
              name="calculationBasis"
              value={formData.calculationBasis}
              onChange={handleChange}
              placeholder="예산 산정 근거를 입력하세요 (예: 계약 내용, 산출 근거 등)"
              rows={4}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-card
                       text-slate-800 placeholder-slate-400
                       transition-all duration-200
                       focus:border-primary focus:ring-2 focus:ring-primary/20
                       resize-none"
            />
          </div>
        </div>

        {/* 메모 */}
        <div className="mb-6">
          <Input
            label="메모"
            name="memo"
            value={formData.memo}
            onChange={handleChange}
            placeholder="메모를 입력하세요"
          />
        </div>

        {/* 첨부파일 */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-100">
            첨부파일
          </h4>
          <div className="space-y-3">
            {/* 파일 업로드 버튼 */}
            <div className="flex items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon />
                파일 선택
              </Button>
              <span className="text-xs text-slate-500">
                최대 500KB (PDF, DOC, XLS, 이미지)
              </span>
            </div>

            {/* 파일 에러 메시지 */}
            {fileError && (
              <p className="text-sm text-accent">{fileError}</p>
            )}

            {/* 선택된 파일 표시 */}
            {formData.attachmentName && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <FileIcon />
                <span className="flex-1 text-sm text-slate-700 truncate">
                  {formData.attachmentName}
                </span>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-1 text-slate-400 hover:text-accent transition-colors"
                >
                  <RemoveIcon />
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={handleReset}>
            {editingExpense ? '취소' : '초기화'}
          </Button>
          <Button type="submit" loading={saving}>
            {editingExpense ? '수정' : '등록'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
