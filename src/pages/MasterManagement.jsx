import React, { useState } from 'react'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Select from '../components/common/Select'
import Table from '../components/common/Table'
import Modal from '../components/common/Modal'
import { useJsonBin } from '../hooks/useJsonBin'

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

const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const tabs = [
  { id: 'departments', label: '부서관리' },
  { id: 'businesses', label: '사업구분관리' },
  { id: 'accounts', label: '계정과목관리' }
]

export default function MasterManagement() {
  const [activeTab, setActiveTab] = useState('departments')
  const [modal, setModal] = useState({ isOpen: false, type: '', item: null })
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, type: '', item: null })
  
  const { 
    departments, businesses, accounts,
    addDepartment, updateDepartment, deleteDepartment,
    addBusiness, updateBusiness, deleteBusiness,
    addAccount, updateAccount, deleteAccount,
    loading
  } = useJsonBin()

  // 탭별 데이터 및 컬럼 설정
  const getTabConfig = () => {
    switch (activeTab) {
      case 'departments':
        return {
          data: departments,
          columns: [
            { key: 'name', label: '부서명' },
            { key: 'actions', label: '관리', align: 'center', width: '120px', render: (_, row) => renderActions(row, 'department') }
          ],
          addLabel: '부서 추가',
          editLabel: '부서 수정',
          deleteLabel: '부서 삭제',
          fields: [{ name: 'name', label: '부서명', required: true }]
        }
      case 'businesses':
        return {
          data: businesses,
          columns: [
            { key: 'name', label: '사업구분명' },
            { key: 'actions', label: '관리', align: 'center', width: '120px', render: (_, row) => renderActions(row, 'business') }
          ],
          addLabel: '사업구분 추가',
          editLabel: '사업구분 수정',
          deleteLabel: '사업구분 삭제',
          fields: [{ name: 'name', label: '사업구분명', required: true }]
        }
      case 'accounts':
        return {
          data: accounts,
          columns: [
            { key: 'name', label: '계정과목명' },
            { key: 'type', label: '유형', render: (value) => value === 'fixed' ? '고정비' : '변동비' },
            { key: 'actions', label: '관리', align: 'center', width: '120px', render: (_, row) => renderActions(row, 'account') }
          ],
          addLabel: '계정과목 추가',
          editLabel: '계정과목 수정',
          deleteLabel: '계정과목 삭제',
          fields: [
            { name: 'name', label: '계정과목명', required: true },
            { name: 'type', label: '유형', type: 'select', options: [
              { value: 'fixed', label: '고정비' },
              { value: 'variable', label: '변동비' }
            ], required: true }
          ]
        }
      default:
        return { data: [], columns: [], fields: [] }
    }
  }

  const renderActions = (row, type) => (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => setModal({ isOpen: true, type, item: row })}
        className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
        title="수정"
      >
        <EditIcon />
      </button>
      <button
        onClick={() => setDeleteModal({ isOpen: true, type, item: row })}
        className="p-1.5 text-slate-500 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
        title="삭제"
      >
        <DeleteIcon />
      </button>
    </div>
  )

  const config = getTabConfig()

  return (
    <div className="space-y-6">
      {/* 탭 네비게이션 */}
      <div className="bg-white rounded-card shadow-card p-1 inline-flex">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-6 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-200
              ${activeTab === tab.id 
                ? 'bg-primary text-white shadow-card' 
                : 'text-slate-600 hover:bg-slate-50'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 데이터 테이블 */}
      <Card 
        title={config.addLabel?.replace('추가', '목록')}
        action={
          <Button
            size="sm"
            onClick={() => setModal({ isOpen: true, type: activeTab.slice(0, -1), item: null })}
          >
            <PlusIcon />
            {config.addLabel}
          </Button>
        }
      >
        <Table
          columns={config.columns}
          data={config.data}
          loading={loading}
          emptyMessage="등록된 데이터가 없습니다."
        />
      </Card>

      {/* 추가/수정 모달 */}
      <FormModal
        isOpen={modal.isOpen}
        onClose={() => setModal({ isOpen: false, type: '', item: null })}
        type={modal.type}
        item={modal.item}
        fields={config.fields}
        onSave={async (data) => {
          if (modal.type === 'department') {
            if (modal.item) {
              await updateDepartment(modal.item.id, data)
            } else {
              await addDepartment(data)
            }
          } else if (modal.type === 'business') {
            if (modal.item) {
              await updateBusiness(modal.item.id, data)
            } else {
              await addBusiness(data)
            }
          } else if (modal.type === 'account') {
            if (modal.item) {
              await updateAccount(modal.item.id, data)
            } else {
              await addAccount(data)
            }
          }
          setModal({ isOpen: false, type: '', item: null })
        }}
      />

      {/* 삭제 확인 모달 */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, type: '', item: null })}
        title={config.deleteLabel}
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModal({ isOpen: false, type: '', item: null })}>
              취소
            </Button>
            <Button 
              variant="danger" 
              onClick={async () => {
                if (deleteModal.type === 'department') {
                  await deleteDepartment(deleteModal.item.id)
                } else if (deleteModal.type === 'business') {
                  await deleteBusiness(deleteModal.item.id)
                } else if (deleteModal.type === 'account') {
                  await deleteAccount(deleteModal.item.id)
                }
                setDeleteModal({ isOpen: false, type: '', item: null })
              }}
            >
              삭제
            </Button>
          </div>
        }
      >
        <p className="text-slate-600">
          <span className="font-medium">{deleteModal.item?.name}</span>을(를) 삭제하시겠습니까?
          <br />
          <span className="text-sm text-slate-500">이 작업은 되돌릴 수 없습니다.</span>
        </p>
      </Modal>
    </div>
  )
}

// 폼 모달 컴포넌트
function FormModal({ isOpen, onClose, type, item, fields, onSave }) {
  const [formData, setFormData] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // 모달이 열릴 때 폼 데이터 초기화
  React.useEffect(() => {
    if (isOpen) {
      if (item) {
        setFormData(item)
      } else {
        const initial = {}
        fields?.forEach(f => {
          initial[f.name] = f.type === 'select' ? '' : ''
        })
        setFormData(initial)
      }
      setErrors({})
    }
  }, [isOpen, item, fields])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    fields?.forEach(field => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label}을(를) 입력하세요`
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    
    setSaving(true)
    try {
      await onSave(formData)
    } finally {
      setSaving(false)
    }
  }

  const title = item 
    ? `${type === 'department' ? '부서' : type === 'business' ? '사업구분' : '계정과목'} 수정`
    : `${type === 'department' ? '부서' : type === 'business' ? '사업구분' : '계정과목'} 추가`

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            {item ? '수정' : '추가'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields?.map(field => (
          field.type === 'select' ? (
            <Select
              key={field.name}
              label={field.label}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={handleChange}
              options={field.options}
              error={errors[field.name]}
              required={field.required}
            />
          ) : (
            <Input
              key={field.name}
              label={field.label}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={handleChange}
              error={errors[field.name]}
              required={field.required}
            />
          )
        ))}
      </form>
    </Modal>
  )
}

