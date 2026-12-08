import React, { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Database,
  Gamepad2,
  ImagePlus,
  Monitor,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserRound,
} from 'lucide-react'

const SETTINGS_SECTIONS = [
  {
    id: 'profile',
    label: 'Profil guru',
    description: 'Nama, email, mata pelajaran, dan sekolah',
    icon: UserRound,
  },
  {
    id: 'smartboards',
    label: 'SmartBoard terhubung',
    description: 'Kelola perangkat SmartBoard yang tersimpan',
    icon: Monitor,
  },
  {
    id: 'game',
    label: 'Preferensi game',
    description: 'Atur durasi soal, mode, dan tampilan permainan',
    icon: Gamepad2,
  },
  {
    id: 'security',
    label: 'Keamanan dan notifikasi',
    description: 'Keluar otomatis dan pengingat sesi',
    icon: Shield,
  },
  {
    id: 'data',
    label: 'Data aplikasi',
    description: 'Kelola bank soal yang tersimpan di browser ini',
    icon: Database,
  },
]

const SECTION_TITLES = Object.fromEntries(
  SETTINGS_SECTIONS.map(({ id, label }) => [id, label]),
)

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase() || 'G'
}

export default function PengaturanPage({ settings, onUpdate, onNotify, onResetBank }) {
  const [section, setSection] = useState('home')
  const [search, setSearch] = useState('')
  const [profileDraft, setProfileDraft] = useState(settings.profile)
  const [showDeviceForm, setShowDeviceForm] = useState(false)
  const [deviceDraft, setDeviceDraft] = useState({ name: '', room: '', code: '' })
  const [avatarError, setAvatarError] = useState('')

  useEffect(() => {
    setProfileDraft(settings.profile)
  }, [settings.profile])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [section])

  const visibleSections = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return SETTINGS_SECTIONS
    return SETTINGS_SECTIONS.filter((item) =>
      `${item.label} ${item.description}`.toLowerCase().includes(query),
    )
  }, [search])

  const updateSection = (key, value) => {
    onUpdate({ ...settings, [key]: value })
  }

  const updateGamePreference = (key, value) => {
    updateSection('game', { ...settings.game, [key]: value })
  }

  const updateSecurityPreference = (key, value) => {
    updateSection('security', { ...settings.security, [key]: value })
  }

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setAvatarError('Pilih file gambar untuk foto profil.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Ukuran foto maksimal 2 MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setAvatarError('Foto tidak dapat dibaca.')
        return
      }
      setAvatarError('')
      setProfileDraft((current) => ({ ...current, avatar: reader.result }))
    }
    reader.onerror = () => setAvatarError('Foto tidak dapat dibaca.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const saveProfile = (event) => {
    event.preventDefault()
    updateSection('profile', profileDraft)
    onNotify('Profil guru berhasil disimpan.')
  }

  const addSmartboard = (event) => {
    event.preventDefault()
    const name = deviceDraft.name.trim()
    const room = deviceDraft.room.trim()
    const code = deviceDraft.code.trim()
    if (!name || !room || !code) return
    if (settings.smartboards.some((device) => device.code.toLowerCase() === code.toLowerCase())) {
      onNotify('ID perangkat tersebut sudah tersimpan.')
      return
    }
    updateSection('smartboards', [
      ...settings.smartboards,
      { id: `smartboard-${Date.now()}`, name, room, code },
    ])
    setDeviceDraft({ name: '', room: '', code: '' })
    setShowDeviceForm(false)
    onNotify('Perangkat disimpan di browser ini.')
  }

  const toggleSessionReminder = async () => {
    if (settings.security.sessionReminder) {
      updateSecurityPreference('sessionReminder', false)
      onNotify('Pengingat sesi dinonaktifkan.')
      return
    }
    if (!('Notification' in window)) {
      onNotify('Browser ini tidak mendukung notifikasi.')
      return
    }
    let permission
    try {
      permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission
    } catch {
      onNotify('Izin notifikasi tidak dapat diminta dari browser ini.')
      return
    }
    if (permission !== 'granted') {
      onNotify('Izin notifikasi belum diberikan. Pengingat tidak diaktifkan.')
      return
    }
    updateSecurityPreference('sessionReminder', true)
    onNotify('Pengingat sesi aktif saat aplikasi terbuka.')
  }

  const renderSwitch = (checked, label, onClick, disabled = false) => (
    <button
      type="button"
      className={`settings-switch ${checked ? 'is-on' : ''}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <span />
    </button>
  )

  const renderHome = () => (
    <>
      <header className="settings-page-heading">
        <div className="settings-heading-icon"><SlidersHorizontal size={22} /></div>
        <div>
          <h1 className="page-title">Pengaturan</h1>
          <p>Kelola preferensi akun dan aplikasi Dolan Arena.</p>
        </div>
      </header>

      <label className="settings-search">
        <Search size={18} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Telusuri pengaturan"
          aria-label="Telusuri pengaturan"
        />
      </label>

      <section className="settings-category-list" aria-label="Kategori pengaturan">
        {visibleSections.map((item) => {
          const Icon = item.icon
          return (
            <button
              type="button"
              key={item.id}
              className="settings-category"
              onClick={() => setSection(item.id)}
            >
              <span className={`settings-category-icon settings-icon-${item.id}`}><Icon size={20} /></span>
              <span className="settings-category-copy">
                <strong>{item.label}</strong>
                <small>
                  {item.id === 'profile'
                    ? `${settings.profile.fullName} · ${settings.profile.email}`
                    : item.id === 'smartboards'
                      ? `${settings.smartboards.length} perangkat tersimpan`
                      : item.description}
                </small>
              </span>
              <ChevronRight size={19} className="settings-chevron" />
            </button>
          )
        })}
        {!visibleSections.length && (
          <div className="settings-empty">Tidak ada pengaturan yang cocok dengan pencarian.</div>
        )}
      </section>
      <p className="settings-local-note">Pengaturan ini disimpan di browser yang sedang digunakan.</p>
    </>
  )

  const renderProfile = () => (
    <form className="settings-detail-card" onSubmit={saveProfile}>
      <div className="settings-profile-avatar-row">
        {profileDraft.avatar
          ? <img className="settings-avatar" src={profileDraft.avatar} alt="Foto profil guru" />
          : <span className="settings-avatar">{initials(profileDraft.fullName)}</span>}
        <div>
          <strong>Foto profil</strong>
          <label className="settings-upload-button">
            <ImagePlus size={15} /> Ganti foto
            <input type="file" accept="image/*" onChange={handleAvatarChange} />
          </label>
          <small>JPG atau PNG, maksimal 2 MB.</small>
          {avatarError && <span className="settings-error" role="alert">{avatarError}</span>}
        </div>
      </div>
      <div className="settings-form-grid">
        <label className="field-group">
          <span className="field-label">Nama lengkap</span>
          <input
            className="field-input"
            required
            value={profileDraft.fullName}
            onChange={(event) => setProfileDraft({ ...profileDraft, fullName: event.target.value })}
          />
        </label>
        <label className="field-group">
          <span className="field-label">Email</span>
          <input
            type="email"
            className="field-input"
            required
            value={profileDraft.email}
            onChange={(event) => setProfileDraft({ ...profileDraft, email: event.target.value })}
          />
        </label>
        <label className="field-group">
          <span className="field-label">Mata pelajaran</span>
          <select
            className="field-select"
            value={profileDraft.subject}
            onChange={(event) => setProfileDraft({ ...profileDraft, subject: event.target.value })}
          >
            {['Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 'IPA', 'IPS', 'Lainnya'].map((subject) => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </label>
        <label className="field-group">
          <span className="field-label">Sekolah</span>
          <input
            className="field-input"
            required
            value={profileDraft.school}
            onChange={(event) => setProfileDraft({ ...profileDraft, school: event.target.value })}
          />
        </label>
      </div>
      <div className="settings-detail-actions">
        <button type="submit" className="btn-primary-blue"><Check size={15} /> Simpan profil</button>
      </div>
    </form>
  )

  const renderSmartboards = () => (
    <>
      <section className="settings-detail-card">
        <div className="settings-section-topline">
          <div>
            <h2>SmartBoard terhubung</h2>
            <p>Kelola nama dan kode perangkat untuk sesi kelas.</p>
          </div>
          <button type="button" className="btn-primary-blue" onClick={() => setShowDeviceForm((shown) => !shown)}>
            {showDeviceForm ? 'Tutup form' : 'Hubungkan SmartBoard'}
          </button>
        </div>
        {showDeviceForm && (
          <form className="settings-device-form" onSubmit={addSmartboard}>
            <label className="field-group">
              <span className="field-label">Nama perangkat</span>
              <input
                className="field-input"
                required
                placeholder="Contoh: SmartBoard ruang XI IPA 2"
                value={deviceDraft.name}
                onChange={(event) => setDeviceDraft({ ...deviceDraft, name: event.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Ruang / kelas</span>
              <input
                className="field-input"
                required
                placeholder="Contoh: XI IPA 2"
                value={deviceDraft.room}
                onChange={(event) => setDeviceDraft({ ...deviceDraft, room: event.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Kode perangkat</span>
              <input
                className="field-input"
                required
                placeholder="Masukkan kode SmartBoard"
                value={deviceDraft.code}
                onChange={(event) => setDeviceDraft({ ...deviceDraft, code: event.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary-blue">Simpan perangkat</button>
          </form>
        )}
        {settings.smartboards.length ? (
          <div className="settings-device-list">
            {settings.smartboards.map((device) => (
              <article className="settings-device-row" key={device.id}>
                <span className="settings-device-icon"><Monitor size={18} /></span>
                <span className="settings-device-copy">
                  <strong>{device.name}</strong>
                  <small>{device.room} · Kode {device.code}</small>
                </span>
                <span className="settings-device-status">Tersimpan</span>
                <button
                  type="button"
                  className="settings-disconnect"
                  aria-label={`Putuskan ${device.name}`}
                  onClick={() => {
                    updateSection('smartboards', settings.smartboards.filter((item) => item.id !== device.id))
                    onNotify('Perangkat dihapus dari daftar browser ini.')
                  }}
                >
                  Putuskan
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="settings-empty">Belum ada SmartBoard yang disimpan.</div>
        )}
        <p className="settings-local-note">
          Daftar perangkat disimpan secara lokal. Koneksi jaringan SmartBoard belum tersedia di aplikasi ini.
        </p>
      </section>
    </>
  )

  const renderGame = () => (
    <section className="settings-detail-card">
      <div className="settings-section-topline">
        <div><h2>Preferensi game</h2><p>Nilai ini menjadi pengaturan awal untuk sesi dan soal baru.</p></div>
      </div>
      <div className="settings-form-grid">
        <label className="field-group">
          <span className="field-label">Durasi default per soal</span>
          <select
            className="field-select"
            value={settings.game.defaultDuration}
            onChange={(event) => updateGamePreference('defaultDuration', Number(event.target.value))}
          >
            {[10, 20, 30, 45, 60].map((seconds) => (
              <option key={seconds} value={seconds}>{seconds} detik</option>
            ))}
          </select>
        </label>
        <label className="field-group">
          <span className="field-label">Mode default</span>
          <select
            className="field-select"
            value={settings.game.defaultMode}
            onChange={(event) => updateGamePreference('defaultMode', event.target.value)}
          >
            <option value="latihan">Latihan (semua main sampai akhir)</option>
            <option value="arena">Arena (mode kompetitif)</option>
          </select>
        </label>
      </div>
      <div className="settings-preference-list">
        <div className="settings-preference-row">
          <span><strong>Tampilkan pembahasan</strong><small>Pembahasan muncul di SmartBoard setelah jawaban dibuka.</small></span>
          {renderSwitch(settings.game.showExplanation, 'Tampilkan pembahasan', () => updateGamePreference('showExplanation', !settings.game.showExplanation))}
        </div>
        <div className="settings-preference-row">
          <span><strong>Efek suara di SmartBoard</strong><small>Putar bunyi singkat saat jawaban dibuka.</small></span>
          {renderSwitch(settings.game.soundEffects, 'Efek suara di SmartBoard', () => updateGamePreference('soundEffects', !settings.game.soundEffects))}
        </div>
        <div className="settings-preference-row">
          <span><strong>Acak urutan opsi jawaban</strong><small>Urutan pilihan diacak saat sesi SmartBoard dimulai.</small></span>
          {renderSwitch(settings.game.shuffleAnswers, 'Acak urutan opsi jawaban', () => updateGamePreference('shuffleAnswers', !settings.game.shuffleAnswers))}
        </div>
      </div>
    </section>
  )

  const renderSecurity = () => (
    <section className="settings-detail-card">
      <div className="settings-section-topline">
        <div><h2>Keamanan dan notifikasi</h2><p>Kontrol sesi pada perangkat ini.</p></div>
      </div>
      <div className="settings-security-row">
        <label className="field-group">
          <span className="field-label">Keluar otomatis dari SmartBoard jika tidak aktif</span>
          <select
            className="field-select"
            value={settings.security.inactivityMinutes}
            onChange={(event) => updateSecurityPreference('inactivityMinutes', Number(event.target.value))}
          >
            {[5, 15, 30, 60].map((minutes) => (
              <option key={minutes} value={minutes}>{minutes} menit tidak aktif</option>
            ))}
          </select>
        </label>
      </div>
      <div className="settings-preference-list">
        <div className="settings-preference-row">
          <span><strong>Pengingat sebelum sesi terjadwal</strong><small>Notifikasi browser 10 menit sebelum sesi, saat aplikasi terbuka.</small></span>
          {renderSwitch(settings.security.sessionReminder, 'Pengingat sebelum sesi terjadwal', toggleSessionReminder)}
        </div>
        <div className="settings-preference-row is-disabled">
          <span><strong>Ringkasan mingguan lewat email</strong><small>Memerlukan layanan email dan akun guru; belum tersedia.</small></span>
          {renderSwitch(false, 'Ringkasan mingguan lewat email belum tersedia', () => {}, true)}
        </div>
      </div>
      <div className="settings-password-row">
        <div><strong>Kata sandi</strong><small>Pengelolaan akun belum terhubung ke server autentikasi.</small></div>
        <button type="button" className="btn-outline" disabled title="Memerlukan akun dengan autentikasi">
          Ganti kata sandi
        </button>
      </div>
    </section>
  )

  const renderData = () => (
    <section className="settings-detail-card settings-data-card">
      <span className="settings-data-icon"><Database size={21} /></span>
      <div>
        <h2>Reset bank soal</h2>
        <p>Ganti bank soal saat ini dengan data awal. Perubahan ini tidak dapat dibatalkan.</p>
      </div>
      <button
        type="button"
        className="settings-danger-button"
        onClick={() => {
          if (window.confirm('Reset bank soal ke data awal? Soal yang ditambahkan akan dihapus.')) {
            onResetBank()
          }
        }}
      >
        <Trash2 size={15} /> Reset bank soal
      </button>
    </section>
  )

  const detailViews = {
    profile: renderProfile,
    smartboards: renderSmartboards,
    game: renderGame,
    security: renderSecurity,
    data: renderData,
  }

  return (
    <div className="page-container settings-page">
      {section === 'home' ? renderHome() : (
        <>
          <button type="button" className="back-link settings-back-link" onClick={() => setSection('home')}>
            <ArrowLeft size={16} /> Pengaturan
          </button>
          <header className="settings-page-heading settings-detail-heading">
            <div className="settings-heading-icon">
              {section === 'security' ? <Shield size={22} /> : section === 'game' ? <Gamepad2 size={22} /> : section === 'smartboards' ? <Monitor size={22} /> : section === 'data' ? <Database size={22} /> : <UserRound size={22} />}
            </div>
            <div>
              <h1 className="page-title">{SECTION_TITLES[section]}</h1>
              <p>Sesuaikan pengaturan untuk kebutuhan mengajar Anda.</p>
            </div>
          </header>
          {detailViews[section]?.()}
        </>
      )}
    </div>
  )
}
