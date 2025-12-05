import { useState } from 'react'
import Card from '../common/Card'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'
import { formatDate, formatYearMonth } from '../../utils/format'

const MailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const MailOpenIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
  </svg>
)

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

export default function FeedbackList({ departmentId, showAll = false }) {
  const { feedbacks, departments, markFeedbackAsRead, deleteFeedback, getUserName, getDepartmentName } = useJsonBin()
  const { user, canWriteFeedback } = useAuth()
  
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, feedback: null })

  // 피드백 필터링
  const filteredFeedbacks = showAll
    ? feedbacks
    : feedbacks.filter(f => f.targetDepartmentId === (departmentId || user?.departmentId))

  // 정렬 (최신순)
  const sortedFeedbacks = [...filteredFeedbacks].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )

  const handleFeedbackClick = async (feedback) => {
    setSelectedFeedback(feedback)
    if (!feedback.isRead && feedback.targetDepartmentId === user?.departmentId) {
      await markFeedbackAsRead(feedback.id)
    }
  }

  const handleDelete = async () => {
    if (deleteModal.feedback) {
      await deleteFeedback(deleteModal.feedback.id)
      setDeleteModal({ isOpen: false, feedback: null })
      setSelectedFeedback(null)
    }
  }

  if (sortedFeedbacks.length === 0) {
    return (
      <Card title="피드백">
        <div className="text-center py-8 text-slate-500">
          <MailIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>받은 피드백이 없습니다.</p>
        </div>
      </Card>
    )
  }

  return (
    <>
      <Card title="피드백" subtitle={`총 ${sortedFeedbacks.length}건`}>
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {sortedFeedbacks.map(feedback => (
            <div
              key={feedback.id}
              onClick={() => handleFeedbackClick(feedback)}
              className={`
                p-4 rounded-lg cursor-pointer transition-all duration-200
                ${feedback.isRead 
                  ? 'bg-slate-50 hover:bg-slate-100' 
                  : 'bg-blue-50 hover:bg-blue-100 border-l-4 border-primary'
                }
              `}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 ${feedback.isRead ? 'text-slate-400' : 'text-primary'}`}>
                  {feedback.isRead ? <MailOpenIcon /> : <MailIcon />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-medium truncate ${feedback.isRead ? 'text-slate-700' : 'text-slate-900'}`}>
                      {feedback.title}
                    </h4>
                    {!feedback.isRead && (
                      <span className="px-1.5 py-0.5 bg-primary text-white text-xs rounded">NEW</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate">{feedback.content}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span>{formatYearMonth(feedback.targetYear, feedback.targetMonth)}</span>
                    <span>•</span>
                    <span>{formatDate(feedback.createdAt)}</span>
                    {showAll && (
                      <>
                        <span>•</span>
                        <span>{getDepartmentName(feedback.targetDepartmentId)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 피드백 상세 모달 */}
      <Modal
        isOpen={!!selectedFeedback}
        onClose={() => setSelectedFeedback(null)}
        title="피드백 상세"
        size="md"
        footer={
          <div className="flex justify-between">
            {canWriteFeedback() && selectedFeedback?.createdBy === user?.id && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setDeleteModal({ isOpen: true, feedback: selectedFeedback })}
              >
                <TrashIcon />
                삭제
              </Button>
            )}
            <Button variant="secondary" onClick={() => setSelectedFeedback(null)}>
              닫기
            </Button>
          </div>
        }
      >
        {selectedFeedback && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">{selectedFeedback.title}</h3>
              <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                <span>대상: {getDepartmentName(selectedFeedback.targetDepartmentId)}</span>
                <span>•</span>
                <span>{formatYearMonth(selectedFeedback.targetYear, selectedFeedback.targetMonth)}</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-slate-700 whitespace-pre-wrap">{selectedFeedback.content}</p>
            </div>
            
            <div className="text-sm text-slate-400 text-right">
              작성자: {getUserName(selectedFeedback.createdBy)} • {formatDate(selectedFeedback.createdAt)}
            </div>
          </div>
        )}
      </Modal>

      {/* 삭제 확인 모달 */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, feedback: null })}
        title="피드백 삭제"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModal({ isOpen: false, feedback: null })}>
              취소
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              삭제
            </Button>
          </div>
        }
      >
        <p className="text-slate-600">
          이 피드백을 삭제하시겠습니까?
          <br />
          <span className="text-sm text-slate-500">이 작업은 되돌릴 수 없습니다.</span>
        </p>
      </Modal>
    </>
  )
}

