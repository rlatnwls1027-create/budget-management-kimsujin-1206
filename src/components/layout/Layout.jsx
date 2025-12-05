import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleMenuClick = () => {
    setSidebarOpen(true)
  }

  const handleSidebarClose = () => {
    setSidebarOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* 사이드바 */}
        <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

        {/* 메인 컨텐츠 영역 - 사이드바 너비만큼 마진 적용 */}
        <main className="flex-1 min-h-screen w-full lg:w-[calc(100%-240px)]">
          <div className="p-4 lg:p-6 max-w-full overflow-x-hidden">
            {/* 헤더 */}
            <Header onMenuClick={handleMenuClick} />

            {/* 페이지 컨텐츠 */}
            <div className="animate-fadeIn">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
