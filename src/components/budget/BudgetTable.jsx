import { useState, useMemo } from 'react'
import Card from '../common/Card'
import Table from '../common/Table'
import Button from '../common/Button'
import Select from '../common/Select'
import Modal from '../common/Modal'
import { useJsonBin } from '../../hooks/useJsonBin'
import { formatCurrency, formatYearMonth, getYearOptions, getMonthOptions } from '../../utils/format'

const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

const DeleteIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

export default function BudgetTable({ onEdit, readOnly = false }) {
  const { budgets, departments, deleteBudget, getDepartmentName, getBusinessName, getAccountName, loading } = useJsonBin()
  
  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    month: '',
    departmentId: ''
  })
  
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, budget: null })

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const filteredBudgets = useMemo(() => {
    return budgets.filter(budget => {
      if (filters.year && budget.year !== parseInt(filters.year)) return false
      if (filters.month && budget.month !== parseInt(filters.month)) return false
      if (filters.departmentId && budget.departmentId !== filters.departmentId) return false
      return true
    }).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      if (a.month !== b.month) return b.month - a.month
      return getDepartmentName(a.departmentId).localeCompare(getDepartmentName(b.departmentId))
    })
  }, [budgets, filters, getDepartmentName])

  const handleDelete = async () => {
    if (deleteModal.budget) {
      await deleteBudget(deleteModal.budget.id)
      setDeleteModal({ isOpen: false, budget: null })
    }
  }

  const columns = [
    {
      key: 'period',
      label: '기간',
      render: (_, row) => formatYearMonth(row.year, row.month)
    },
    {
      key: 'departmentId',
      label: '부서',
      render: (value) => getDepartmentName(value)
    },
    {
      key: 'businessId',
      label: '사업구분',
      render: (value) => getBusinessName(value)
    },
    {
      key: 'accountId',
      label: '계정과목',
      render: (value) => getAccountName(value)
    },
    {
      key: 'plannedAmount',
      label: '계획금액',
      align: 'right',
      render: (value) => formatCurrency(value)
    }
  ]

  // readOnly가 아닐 때만 관리 컬럼 추가
  if (!readOnly) {
    columns.push({
      key: 'actions',
      label: '관리',
      align: 'center',
      width: '120px',
      render: (_, row) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onEdit(row)}
            className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
            title="수정"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => setDeleteModal({ isOpen: true, budget: row })}
            className="p-1.5 text-slate-500 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
            title="삭제"
          >
            <DeleteIcon />
          </button>
        </div>
      )
    })
  }

  const departmentOptions = [
    { value: '', label: '전체 부서' },
    ...departments.map(d => ({ value: d.id, label: d.name }))
  ]

  return (
    <>
      <Card 
        title="예산 목록" 
        subtitle={`총 ${filteredBudgets.length}건`}
        action={
          <div className="flex items-center gap-2">
            <Select
              name="year"
              value={filters.year}
              onChange={handleFilterChange}
              options={getYearOptions()}
              selectClassName="py-1.5 text-sm"
            />
            <Select
              name="month"
              value={filters.month}
              onChange={handleFilterChange}
              options={[{ value: '', label: '전체' }, ...getMonthOptions()]}
              selectClassName="py-1.5 text-sm"
            />
            <Select
              name="departmentId"
              value={filters.departmentId}
              onChange={handleFilterChange}
              options={departmentOptions}
              selectClassName="py-1.5 text-sm"
            />
          </div>
        }
      >
        <Table
          columns={columns}
          data={filteredBudgets}
          loading={loading}
          emptyMessage="등록된 예산이 없습니다."
        />
      </Card>

      {/* 삭제 확인 모달 */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, budget: null })}
        title="예산 삭제"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModal({ isOpen: false, budget: null })}>
              취소
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              삭제
            </Button>
          </div>
        }
      >
        <p className="text-slate-600">
          해당 예산을 삭제하시겠습니까?
          <br />
          <span className="text-sm text-slate-500">이 작업은 되돌릴 수 없습니다.</span>
        </p>
      </Modal>
    </>
  )
}
