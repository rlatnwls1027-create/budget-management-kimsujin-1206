import { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { getYearOptions, getMonthOptions } from '../../utils/format'

export default function FeedbackModal({ 
  isOpen, 
  onClose, 
  targetDepartmentId,
  targetYear,
  targetMonth 
}) {
  const { departments, addFeedback } = useJsonBin()
  const { user } = useAuth()
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetDepartmentId: '',
    targetYear: new Date().getFullYear(),
    targetMonth: new Date().getMonth() + 1
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // props로 전달된 값으로 초기화
  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        targetDepartmentId: targetDepartmentId || '',
        targetYear: targetYear || new Date().getFullYear(),
        targetMonth: targetMonth || new Date().getMonth() + 1,
        title: '',
        content: ''
      }))
      setErrors({})
    }
  }, [isOpen, targetDepartmentId, targetYear, targetMonth])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = '제목을 입력하세요'
    if (!formData.content.trim()) newErrors.content = '내용을 입력하세요'
    if (!formData.targetDepartmentId) newErrors.targetDepartmentId = '부서를 선택하세요'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      await addFeedback({
        title: formData.title,
        content: formData.content,
        targetDepartmentId: formData.targetDepartmentId,
        targetYear: parseInt(formData.targetYear),
        targetMonth: parseInt(formData.targetMonth),
        createdBy: user?.id
      })
      onClose()
    } catch (error) {
      console.error('피드백 저장 실패:', error)
    } finally {
      setSaving(false)
    }
  }

  const departmentOptions = departments.map(d => ({ value: d.id, label: d.name }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="피드백 작성"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Select
            label="대상 부서"
            name="targetDepartmentId"
            value={formData.targetDepartmentId}
            onChange={handleChange}
            options={departmentOptions}
            error={errors.targetDepartmentId}
            required
          />
          <Select
            label="연도"
            name="targetYear"
            value={formData.targetYear}
            onChange={handleChange}
            options={getYearOptions()}
          />
          <Select
            label="월"
            name="targetMonth"
            value={formData.targetMonth}
            onChange={handleChange}
            options={getMonthOptions()}
          />
        </div>

        <Input
          label="제목"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="피드백 제목을 입력하세요"
          error={errors.title}
          required
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            내용 <span className="text-accent">*</span>
          </label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="피드백 내용을 입력하세요"
            rows={5}
            className={`
              w-full px-4 py-2.5 
              border rounded-card
              text-slate-800 placeholder-slate-400
              transition-all duration-200
              focus:border-primary focus:ring-2 focus:ring-primary/20
              resize-none
              ${errors.content ? 'border-accent' : 'border-slate-200'}
            `}
          />
          {errors.content && (
            <p className="mt-1.5 text-sm text-accent">{errors.content}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" loading={saving}>
            전송
          </Button>
        </div>
      </form>
    </Modal>
  )
}

