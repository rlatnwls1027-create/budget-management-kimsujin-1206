import { useState, useMemo } from 'react'
import Card from '../common/Card'
import Table from '../common/Table'
import Button from '../common/Button'
import Select from '../common/Select'
import Modal from '../common/Modal'
import ExpenseDetailModal from './ExpenseDetailModal'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, formatYearMonth, getYearOptions, getMonthOptions } from '../../utils/format'

const ViewIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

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

const budgetStatusLabels = {
  within: { label: '예산내', color: 'bg-green-100 text-green-700' },
  over: { label: '예산초과', color: 'bg-red-100 text-red-700' },
  outside: { label: '예산외', color: 'bg-amber-100 text-amber-700' }
}

export default function ExpenseTable({ onEdit, readOnly = false, departmentFilter = null }) {
  const { expenses, departments, deleteExpense, getDepartmentName, getBusinessName, getAccountName, loading } = useJsonBin()
  const { canManageExpense } = useAuth()
  
  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    month: '',
    departmentId: departmentFilter || ''
  })
  
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, expense: null })
  const [detailModal, setDetailModal] = useState({ isOpen: false, expense: null })

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      if (filters.year && expense.year !== parseInt(filters.year)) return false
      if (filters.month && expense.month !== parseInt(filters.month)) return false
      
      // departmentFilter가 있으면 해당 부서만 표시
      if (departmentFilter) {
        if (expense.departmentId !== departmentFilter) return false
      } else if (filters.departmentId && expense.departmentId !== filters.departmentId) {
        return false
      }
      
      return true
    }).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      if (a.month !== b.month) return b.month - a.month
      return getDepartmentName(a.departmentId).localeCompare(getDepartmentName(b.departmentId))
    })
  }, [expenses, filters, departmentFilter, getDepartmentName])

  const handleDelete = async () => {
    if (deleteModal.expense) {
      await deleteExpense(deleteModal.expense.id)
      setDeleteModal({ isOpen: false, expense: null })
    }
  }

  const handleView = (expense) => {
    setDetailModal({ isOpen: true, expense })
  }

  const handleEditFromDetail = (expense) => {
    setDetailModal({ isOpen: false, expense: null })
    onEdit?.(expense)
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
      key: 'projectName',
      label: '프로젝트명',
      render: (value) => value || '-'
    },
    {
      key: 'budgetStatus',
      label: '상태',
      render: (value) => {
        const status = budgetStatusLabels[value] || budgetStatusLabels.within
        return (
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${status.color}`}>
            {status.label}
          </span>
        )
      }
    },
    {
      key: 'actualAmount',
      label: '실적금액',
      align: 'right',
      render: (value) => formatCurrency(value)
    },
    {
      key: 'actions',
      label: '관리',
      align: 'center',
      width: '140px',
      render: (_, row) => {
        const canEdit = !readOnly && canManageExpense(row.departmentId)
        
        return (
          <div className="flex items-center justify-center gap-1">
            {/* 상세보기는 항상 표시 */}
            <button
              onClick={() => handleView(row)}
              className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="상세보기"
            >
              <ViewIcon />
            </button>
            
            {canEdit && (
              <>
                <button
                  onClick={() => onEdit(row)}
                  className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  title="수정"
                >
                  <EditIcon />
                </button>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, expense: row })}
                  className="p-1.5 text-slate-500 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                  title="삭제"
                >
                  <DeleteIcon />
                </button>
              </>
            )}
          </div>
        )
      }
    }
  ]

  const departmentOptions = [
    { value: '', label: '전체 부서' },
    ...departments.map(d => ({ value: d.id, label: d.name }))
  ]

  return (
    <>
      <Card 
        title="지출 목록" 
        subtitle={`총 ${filteredExpenses.length}건`}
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
            {/* departmentFilter가 없을 때만 부서 필터 표시 */}
            {!departmentFilter && (
              <Select
                name="departmentId"
                value={filters.departmentId}
                onChange={handleFilterChange}
                options={departmentOptions}
                selectClassName="py-1.5 text-sm"
              />
            )}
          </div>
        }
      >
        <Table
          columns={columns}
          data={filteredExpenses}
          loading={loading}
          emptyMessage="등록된 지출이 없습니다."
        />
      </Card>

      {/* 상세보기 모달 */}
      <ExpenseDetailModal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, expense: null })}
        expense={detailModal.expense}
        onEdit={!readOnly && canManageExpense(detailModal.expense?.departmentId) ? handleEditFromDetail : null}
      />

      {/* 삭제 확인 모달 */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, expense: null })}
        title="지출 삭제"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModal({ isOpen: false, expense: null })}>
              취소
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              삭제
            </Button>
          </div>
        }
      >
        <p className="text-slate-600">
          해당 지출을 삭제하시겠습니까?
          <br />
          <span className="text-sm text-slate-500">이 작업은 되돌릴 수 없습니다.</span>
        </p>
      </Modal>
    </>
  )
}
