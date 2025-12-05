import Modal from '../common/Modal'
import Button from '../common/Button'
import { useJsonBin } from '../../hooks/useJsonBin'
import { formatCurrency, formatDate, formatYearMonth } from '../../utils/format'

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

const FileIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

const budgetStatusLabels = {
  within: { label: '예산내', color: 'bg-green-100 text-green-700' },
  over: { label: '예산초과', color: 'bg-red-100 text-red-700' },
  outside: { label: '예산외', color: 'bg-amber-100 text-amber-700' }
}

// 첨부파일 다운로드
const handleDownload = (base64Data, fileName) => {
  if (!base64Data || !fileName) return

  // Base64 데이터에서 MIME 타입 추출
  const matches = base64Data.match(/^data:([^;]+);base64,/)
  const mimeType = matches ? matches[1] : 'application/octet-stream'
  
  // Base64 디코딩
  const byteString = atob(base64Data.split(',')[1])
  const ab = new ArrayBuffer(byteString.length)
  const ia = new Uint8Array(ab)
  
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i)
  }
  
  const blob = new Blob([ab], { type: mimeType })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 정보 행 컴포넌트
function InfoRow({ label, value, highlight = false }) {
  return (
    <div className="flex py-2 border-b border-slate-100 last:border-0">
      <dt className="w-28 flex-shrink-0 text-sm text-slate-500">{label}</dt>
      <dd className={`flex-1 text-sm ${highlight ? 'font-semibold text-primary' : 'text-slate-800'}`}>
        {value || '-'}
      </dd>
    </div>
  )
}

export default function ExpenseDetailModal({ isOpen, onClose, expense, onEdit }) {
  const { getDepartmentName, getBusinessName, getAccountName, getUserName } = useJsonBin()

  if (!expense) return null

  const statusInfo = budgetStatusLabels[expense.budgetStatus] || budgetStatusLabels.within

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="지출 상세"
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          {onEdit && (
            <Button variant="outline" onClick={() => { onClose(); onEdit(expense); }}>
              수정
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            닫기
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 기본 정보 */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full"></span>
            기본 정보
          </h4>
          <div className="bg-slate-50 rounded-lg p-4">
            <dl>
              <InfoRow label="기간" value={formatYearMonth(expense.year, expense.month)} />
              <InfoRow label="부서" value={getDepartmentName(expense.departmentId)} />
              <InfoRow label="사업구분" value={getBusinessName(expense.businessId)} />
              <InfoRow label="계정과목" value={getAccountName(expense.accountId)} />
              <InfoRow label="프로젝트명" value={expense.projectName} />
              <InfoRow label="거래처" value={expense.vendor} />
              <InfoRow label="실적금액" value={formatCurrency(expense.actualAmount)} highlight />
              <div className="flex py-2 border-b border-slate-100">
                <dt className="w-28 flex-shrink-0 text-sm text-slate-500">예산상태</dt>
                <dd>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusInfo.color}`}>
                    {statusInfo.label}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* 계약 정보 */}
        {(expense.contractStartDate || expense.contractEndDate) && (
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-success rounded-full"></span>
              계약 정보
            </h4>
            <div className="bg-slate-50 rounded-lg p-4">
              <dl>
                <InfoRow label="계약 시작일" value={formatDate(expense.contractStartDate)} />
                <InfoRow label="계약 종료일" value={formatDate(expense.contractEndDate)} />
                {expense.contractStartDate && expense.contractEndDate && (
                  <InfoRow 
                    label="계약 기간" 
                    value={`${Math.ceil((new Date(expense.contractEndDate) - new Date(expense.contractStartDate)) / (1000 * 60 * 60 * 24))}일`}
                  />
                )}
              </dl>
            </div>
          </div>
        )}

        {/* 산정근거 */}
        {expense.calculationBasis && (
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-warning rounded-full"></span>
              산정근거
            </h4>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {expense.calculationBasis}
              </p>
            </div>
          </div>
        )}

        {/* 메모 */}
        {expense.memo && (
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-slate-400 rounded-full"></span>
              메모
            </h4>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-700">{expense.memo}</p>
            </div>
          </div>
        )}

        {/* 첨부파일 */}
        {expense.attachment && expense.attachmentName && (
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-accent rounded-full"></span>
              첨부파일
            </h4>
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <FileIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {expense.attachmentName}
                    </p>
                    <p className="text-xs text-slate-500">
                      첨부된 파일
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(expense.attachment, expense.attachmentName)}
                >
                  <DownloadIcon />
                  다운로드
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* 등록 정보 */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>등록자: {getUserName(expense.createdBy)}</span>
            <span>등록일: {formatDate(expense.createdAt)}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}

