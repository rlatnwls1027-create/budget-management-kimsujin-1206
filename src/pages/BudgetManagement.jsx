import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import BudgetForm from '../components/budget/BudgetForm'
import BudgetTable from '../components/budget/BudgetTable'
import Card from '../components/common/Card'

export default function BudgetManagement() {
  const { canManageBudget, isRole } = useAuth()
  const [editingBudget, setEditingBudget] = useState(null)

  const handleEdit = (budget) => {
    if (!canManageBudget()) return
    setEditingBudget(budget)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = () => {
    setEditingBudget(null)
  }

  const handleCancel = () => {
    setEditingBudget(null)
  }

  // executive는 조회만 가능
  if (isRole('executive')) {
    return (
      <div className="space-y-6">
        <div className="bg-purple-50 border border-purple-200 rounded-card p-4">
          <p className="text-purple-700 text-sm">
            <span className="font-medium">조회 전용 모드</span>입니다. 예산 데이터를 확인할 수 있습니다.
          </p>
        </div>
        <BudgetTable onEdit={() => {}} readOnly={true} />
      </div>
    )
  }

  // user는 예산관리 접근 불가 (라우터에서 차단되지만 방어적 코딩)
  if (isRole('user')) {
    return (
      <Card>
        <div className="text-center py-12 text-slate-500">
          <p>예산관리 권한이 없습니다.</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* manager만 입력 폼 표시 */}
      {canManageBudget() && (
        <BudgetForm 
          editingBudget={editingBudget}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
      <BudgetTable onEdit={handleEdit} readOnly={!canManageBudget()} />
    </div>
  )
}
