import React from 'react'
import {
  Home,
  BookOpen,
  Gamepad2,
  Users,
  BarChart3,
  Settings,
  PlusCircle,
  Sparkles,
  Monitor,
  CirclePlay,
} from 'lucide-react'

export default function Sidebar({
  activePage,
  onNavigate,
  totalQuestions,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'dashboard', label: 'Bank soal', icon: BookOpen, badge: totalQuestions },
    { id: 'buat-sesi', label: 'Sesi game', icon: Gamepad2 },
    { id: 'smartboard-login', label: 'SmartBoard', icon: Monitor },
    { id: 'ruang-kuis', label: 'Ruang kuis siswa', icon: CirclePlay },
    { id: 'kelas', label: 'Kelas & siswa', icon: Users },
    { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ]

  const handleNav = (id) => {
    onNavigate(id)
    if (onCloseMobile) onCloseMobile()
  }

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div>
        <div className="brand-box" onClick={() => handleNav('dashboard')}>
          <div className="brand-mark">A</div>
          <div>
            <div className="brand-title">ASALink</div>
            <div className="brand-sub">Arena Guru</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              activePage === item.id ||
              (item.id === 'dashboard' && activePage === 'tambah-soal') ||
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

      <div className="sidebar-footer">
        <div className="sidebar-footer-title">
          <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Tambah Soal Cepat
        </div>
        <div className="sidebar-footer-desc">
          Susun soal baru langsung ke kuis Speed Clash, Territory Grid, atau Coin Wager.
        </div>
        <button
          type="button"
          className="sidebar-footer-btn"
          onClick={() => handleNav('tambah-soal')}
        >
          <PlusCircle size={15} />
          Form Tambah Soal
        </button>
      </div>
    </aside>
  )
}
