import React from 'react'
import {
  Home,
  BookOpen,
  Gamepad2,
  Users,
  BarChart3,
  Settings,
  Monitor,
  CirclePlay,
  LogOut,
} from 'lucide-react'

export default function Sidebar({
  activePage,
  onNavigate,
  onLogout,
  totalQuestions,
  teacherName,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'dashboard', label: 'Bank soal', icon: BookOpen, badge: totalQuestions },
    { id: 'buat-sesi', label: 'Sesi game', icon: Gamepad2 },
    { id: 'kelas', label: 'Kelas & siswa', icon: Users },
    { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    { id: 'smartboard-login', label: 'SmartBoard', icon: Monitor },
    { id: 'ruang-kuis', label: 'Ruang kuis siswa', icon: CirclePlay },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ]

  const handleNav = (id) => {
    onNavigate(id)
    if (onCloseMobile) onCloseMobile()
  }

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div>
        <div className="brand-box" onClick={() => handleNav('beranda')}>
          <div className="brand-mark">D</div>
          <div>
            <div className="brand-title">Dolan</div>
            <div className="brand-sub">{teacherName || 'Arena Guru'}</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              activePage === item.id ||
              (item.id === 'dashboard' &&
                ['tambah-soal', 'buat-kuis', 'edit-kuis', 'hapus-kuis'].includes(activePage)) ||
              (item.id === 'buat-sesi' &&
                ['buat-sesi-form', 'edit-sesi-form'].includes(activePage)) ||
              (item.id === 'ruang-kuis' && activePage === 'ruang-kuis-game')
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {onLogout && (
        <button
          type="button"
          className="btn-soft-pink"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => {
            onLogout()
            if (onCloseMobile) onCloseMobile()
          }}
        >
          <LogOut size={15} />
          Keluar Akun
        </button>
      )}
    </aside>
  )
}
