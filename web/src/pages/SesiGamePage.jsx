import React, { useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Copy,
  Gamepad2,
  MonitorPlay,
  Pencil,
  Play,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'

const STATUS_OPTIONS = [
  { id: 'ongoing', label: 'Berlangsung' },
  { id: 'scheduled', label: 'Terjadwal' },
  { id: 'completed', label: 'Selesai' },
  { id: 'draft', label: 'Draf' },
]

function formatSchedule(value) {
  if (!value) return 'Belum dijadwalkan'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  const day = isToday
    ? 'Hari ini'
    : date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
  const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  return `${day}, ${time}`
}

export default function SesiGamePage({
  sessions,
  quizzes,
  onCreate,
  onEdit,
  onDuplicate,
  onDelete,
  onStart,
}) {
  const [filter, setFilter] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [reportSession, setReportSession] = useState(null)

  const counts = STATUS_OPTIONS.reduce(
    (result, status) => ({
      ...result,
      [status.id]: sessions.filter((session) => session.status === status.id).length,
    }),
    {},
  )
  const filteredSessions = sessions.filter(
    (session) => filter === 'all' || session.status === filter,
  )

  if (pendingDelete) {
    return (
      <div className="page-container session-page">
        <button type="button" className="back-link" onClick={() => setPendingDelete(null)}>
          <ArrowLeft size={16} /> Kembali ke sesi game
        </button>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Hapus sesi</h1>
            <span className="session-page-subtitle">Konfirmasi sebelum menghapus sesi ini.</span>
          </div>
        </div>
        <section className="form-card session-confirm-card">
          <h2 className="form-card-title"><Trash2 size={17} /> Konfirmasi penghapusan</h2>
          <p>
            Hapus sesi <strong>{pendingDelete.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
          </p>
          <div className="session-form-actions">
            <button type="button" className="btn-outline" onClick={() => setPendingDelete(null)}>
              Batal
            </button>
            <button
              type="button"
              className="session-delete-button"
              onClick={() => {
                onDelete(pendingDelete.id)
                setPendingDelete(null)
              }}
            >
              Hapus sesi
            </button>
          </div>
        </section>
      </div>
    )
  }

  if (reportSession) {
    const quiz = quizzes.find((item) => item.id === reportSession.quizId)
    return (
      <div className="page-container session-page">
        <button type="button" className="back-link" onClick={() => setReportSession(null)}>
          <ArrowLeft size={16} /> Kembali ke sesi game
        </button>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Laporan sesi</h1>
            <span className="session-page-subtitle">{reportSession.nama}</span>
          </div>
          <span className="session-status status-completed">Selesai</span>
        </div>
        <section className="form-card session-report-card">
          <h2 className="form-card-title"><Gamepad2 size={17} /> Ringkasan sesi</h2>
          <dl className="session-report-grid">
            <div><dt>Kuis</dt><dd>{quiz?.name || 'Kuis tidak tersedia'}</dd></div>
            <div><dt>Kelas</dt><dd>{reportSession.kelas}</dd></div>
            <div><dt>Materi</dt><dd>{reportSession.bab}</dd></div>
            <div><dt>Jumlah soal</dt><dd>{reportSession.jumlahSoal}</dd></div>
            <div><dt>Jadwal</dt><dd>{formatSchedule(reportSession.jadwal)}</dd></div>
          </dl>
          <p className="session-report-note">
            Rekap skor siswa belum tersedia untuk sesi ini.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="page-container session-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Sesi game</h1>
          <span className="session-page-subtitle">
            Sesi = kuis + template game + kelas + jadwal. Buka sesi di SmartBoard saat pelajaran dimulai.
          </span>
        </div>
        <button type="button" className="btn-primary-blue" onClick={onCreate}>
          <Plus size={15} /> Buat sesi
        </button>
      </div>

      <div className="session-stats">
        <div className="session-stat-card">
          <div className="session-stat-icon ongoing"><MonitorPlay size={18} /></div>
          <div><strong>{counts.ongoing}</strong><span>Berlangsung</span><small>Sedang dimainkan</small></div>
        </div>
        <div className="session-stat-card">
          <div className="session-stat-icon scheduled"><CalendarDays size={18} /></div>
          <div><strong>{counts.scheduled}</strong><span>Terjadwal</span><small>Minggu ini</small></div>
        </div>
        <div className="session-stat-card">
          <div className="session-stat-icon draft"><Pencil size={18} /></div>
          <div><strong>{counts.draft}</strong><span>Draf</span><small>Belum lengkap</small></div>
        </div>
      </div>

      <div className="session-filters" aria-label="Filter sesi">
        <button
          type="button"
          className={`session-filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Semua ({sessions.length})
        </button>
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status.id}
            type="button"
            className={`session-filter-chip ${filter === status.id ? 'active' : ''}`}
            onClick={() => setFilter(status.id)}
          >
            {status.label} ({counts[status.id]})
          </button>
        ))}
      </div>

      <section className="session-card-grid" aria-label="Daftar sesi game">
        {filteredSessions.map((session) => {
          const quiz = quizzes.find((item) => item.id === session.quizId)
          const status = STATUS_OPTIONS.find((item) => item.id === session.status)
          const primaryAction = {
            ongoing: { label: 'Buka di SmartBoard', icon: MonitorPlay, run: () => onStart(session) },
            scheduled: { label: 'Mulai sekarang', icon: Play, run: () => onStart(session) },
            completed: { label: 'Lihat laporan', icon: Gamepad2, run: () => setReportSession(session) },
            draft: { label: 'Lanjutkan', icon: Pencil, run: () => onEdit(session.id) },
          }[session.status]
          const PrimaryIcon = primaryAction?.icon

          return (
            <article key={session.id} className={`session-card session-card-${session.status}`}>
              <div className="session-card-top">
                <span className={`session-template-badge badge-${quiz?.accent || 'gradient'}`}>
                  {quiz?.name || 'Kuis tidak tersedia'}
                </span>
                <span className={`session-status status-${session.status}`}>
                  {status?.label || session.status}
                </span>
              </div>
              <h2 className="session-card-title">{session.nama}</h2>
              <p className="session-card-subtitle">
                {session.bab} · mode {session.mode === 'arena' ? 'Arena' : 'Latihan'}
              </p>
              <div className="session-card-details">
                <div>
                  <Users size={15} />
                  <span><small>Kelas</small><strong>{session.kelas}</strong></span>
                </div>
                <div>
                  <CalendarDays size={15} />
                  <span><small>Jadwal</small><strong>{formatSchedule(session.jadwal)}</strong></span>
                </div>
                <div>
                  <ClipboardList size={15} />
                  <span><small>Soal</small><strong>{session.jumlahSoal} soal</strong></span>
                </div>
              </div>
              <div className="session-card-actions">
                {primaryAction && (
                  <button
                    type="button"
                    className={`session-primary-action action-${session.status}`}
                    onClick={primaryAction.run}
                  >
                    <PrimaryIcon size={14} /> {primaryAction.label}
                  </button>
                )}
                <button type="button" className="session-small-action" onClick={() => onEdit(session.id)}>
                  <Pencil size={12} /> Edit
                </button>
                <button type="button" className="session-small-action" onClick={() => onDuplicate(session)}>
                  <Copy size={12} /> Duplikat
                </button>
                <button
                  type="button"
                  className="session-small-action delete"
                  onClick={() => setPendingDelete(session)}
                >
                  <Trash2 size={12} /> Hapus
                </button>
              </div>
            </article>
          )
        })}
        {filteredSessions.length === 0 && (
          <div className="session-empty">Belum ada sesi pada filter ini.</div>
        )}
      </section>
    </div>
  )
}
