import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import ExpenseForm from '../components/expense/ExpenseForm'
import ExpenseTable from '../components/expense/ExpenseTable'
import FeedbackList from '../components/feedback/FeedbackList'
import Card from '../components/common/Card'

export default function ExpenseManagement() {
  const { canManageExpense, isRole, getUserDepartmentId, canViewAllDepartments } = useAuth()
  const [editingExpense, setEditingExpense] = useState(null)

  const handleEdit = (expense) => {
    // 수정 권한 체크
    if (!canManageExpense(expense.departmentId)) return
    setEditingExpense(expense)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = () => {
    setEditingExpense(null)
  }

  const handleCancel = () => {
    setEditingExpense(null)
  }

  // executive는 조회만 가능
  if (isRole('executive')) {
    return (
      <div className="space-y-6">
        <div className="bg-purple-50 border border-purple-200 rounded-card p-4">
          <p className="text-purple-700 text-sm">
            <span className="font-medium">조회 전용 모드</span>입니다. 지출 데이터를 확인할 수 있습니다.
          </p>
        </div>
        <ExpenseTable onEdit={() => {}} readOnly={true} />
      </div>
    )
  }

  // user 역할
  if (isRole('user')) {
    return (
      <div className="space-y-6">
        {/* 내 부서 안내 */}
        <div className="bg-blue-50 border border-blue-200 rounded-card p-4">
          <p className="text-blue-700 text-sm">
            <span className="font-medium">내 부서</span>의 지출만 등록/조회할 수 있습니다.
          </p>
        </div>

        {/* 피드백 목록 (user만 표시) */}
        <FeedbackList departmentId={getUserDepartmentId()} />

        {/* 지출 입력 폼 */}
        <ExpenseForm 
          editingExpense={editingExpense}
          onSave={handleSave}
          onCancel={handleCancel}
          restrictDepartment={getUserDepartmentId()}
        />

        {/* 지출 목록 (내 부서만) */}
        <ExpenseTable 
          onEdit={handleEdit} 
          departmentFilter={getUserDepartmentId()}
        />
      </div>
    )
  }

  // manager - 전체 권한
  return (
    <div className="space-y-6">
      <ExpenseForm 
        editingExpense={editingExpense}
        onSave={handleSave}
        onCancel={handleCancel}
      />
      <ExpenseTable onEdit={handleEdit} />
    </div>
  )
}
