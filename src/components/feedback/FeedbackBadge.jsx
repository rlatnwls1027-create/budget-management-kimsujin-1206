import { useJsonBin } from '../../hooks/useJsonBin'
import { useAuth } from '../../hooks/useAuth'

export default function FeedbackBadge({ className = '' }) {
  const { feedbacks } = useJsonBin()
  const { user } = useAuth()

  // 현재 사용자 부서의 읽지 않은 피드백 수
  const unreadCount = feedbacks.filter(f => 
    f.targetDepartmentId === user?.departmentId && !f.isRead
  ).length

  if (unreadCount === 0) return null

  return (
    <span className={`
      inline-flex items-center justify-center
      min-w-[18px] h-[18px] px-1
      bg-accent text-white text-xs font-bold
      rounded-full
      animate-pulse
      ${className}
    `}>
      {unreadCount > 99 ? '99+' : unreadCount}
    </span>
  )
}

// 사이드바용 배지 (옆에 표시)
export function SidebarFeedbackBadge() {
  const { feedbacks } = useJsonBin()
  const { user } = useAuth()

  const unreadCount = feedbacks.filter(f => 
    f.targetDepartmentId === user?.departmentId && !f.isRead
  ).length

  if (unreadCount === 0) return null

  return (
    <span className="ml-auto px-2 py-0.5 bg-accent text-white text-xs font-medium rounded-full">
      {unreadCount}
    </span>
  )
}

