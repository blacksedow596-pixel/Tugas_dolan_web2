import React, { useState } from 'react'
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Copy,
  Gamepad2,
  Grid3X3,
  MonitorPlay,
  Pencil,
  Play,
  Plus,
  Timer,
  Users,
  Zap,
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
  onArchive,
  onRestore,
  onStart,
}) {
  const [filter, setFilter] = useState('all') // 'all' | ongoing | scheduled | completed | draft | archived
  const [pendingArchive, setPendingArchive] = useState(null)
  const [reportSession, setReportSession] = useState(null)

  const activeSessions = sessions.filter((s) => !s.diarsipkan)
  const archivedSessions = sessions.filter((s) => s.diarsipkan)

  const counts = STATUS_OPTIONS.reduce(
    (result, status) => ({
      ...result,
      [status.id]: activeSessions.filter((session) => session.status === status.id).length,
    }),
    {},
  )

  const filteredSessions =
    filter === 'archived'
      ? archivedSessions
      : activeSessions.filter((session) => filter === 'all' || session.status === filter)

  if (pendingArchive) {
    return (
      <div className="page-container session-page">
        <button type="button" className="back-link" onClick={() => setPendingArchive(null)}>
          <ArrowLeft size={16} /> Kembali ke sesi game
        </button>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Arsipkan sesi</h1>
            <span className="session-page-subtitle">
              Sesi tidak dihapus permanen agar laporan dan riwayat tetap aman.
            </span>
          </div>
        </div>
        <section className="form-card session-confirm-card">
          <h2 className="form-card-title">
            <Archive size={17} /> Konfirmasi pengarsipan
          </h2>
          <p>
            Arsipkan sesi <strong>{pendingArchive.nama}</strong>? Anda dapat memulihkannya kapan saja
            dari filter <strong>Diarsipkan</strong>.
          </p>
          <div className="session-form-actions">
            <button type="button" className="btn-outline" onClick={() => setPendingArchive(null)}>
              Batal
            </button>
            <button
              type="button"
              className="btn-primary-blue"
              onClick={() => {
                onArchive(pendingArchive.id)
                setPendingArchive(null)
              }}
            >
              <Archive size={15} /> Arsipkan sesi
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
          <h2 className="form-card-title">
            <Gamepad2 size={17} /> Ringkasan sesi
          </h2>
          <dl className="session-report-grid">
            <div>
              <dt>Kuis</dt>
              <dd>{quiz?.name || reportSession.kuisJudul || 'Kuis tidak tersedia'}</dd>
            </div>
            <div>
              <dt>Template</dt>
              <dd>{reportSession.template === 'rebut_sawah' ? 'Rebut Sawah (5×5)' : 'Speed Clash'}</dd>
            </div>
            <div>
              <dt>Kelas</dt>
              <dd>{reportSession.kelas || reportSession.kelasNama}</dd>
            </div>
            <div>
              <dt>Kode Room</dt>
              <dd>{reportSession.kodeRoom || '—'}</dd>
            </div>
            <div>
              <dt>Jumlah soal</dt>
              <dd>{reportSession.jumlahSoal} soal</dd>
            </div>
            <div>
              <dt>Waktu per soal</dt>
              <dd>
                {reportSession.durasiDetik ? `${reportSession.durasiDetik} detik` : 'Ikuti tiap soal'}
              </dd>
            </div>
            <div>
              <dt>Jadwal</dt>
              <dd>{formatSchedule(reportSession.jadwal)}</dd>
            </div>
          </dl>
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
            Buat sesi Speed Clash atau Rebut Sawah, atur waktu per soal, lalu buka di SmartBoard. Sesi
            diarsipkan, tidak dihapus permanen.
          </span>
        </div>
        <button type="button" className="btn-primary-blue" onClick={onCreate}>
          <Plus size={15} /> Buat sesi
        </button>
      </div>

      <div className="session-stats">
        <div className="session-stat-card">
          <div className="session-stat-icon ongoing">
            <MonitorPlay size={18} />
          </div>
          <div>
            <strong>{counts.ongoing}</strong>
            <span>Berlangsung</span>
            <small>Sedang dimainkan</small>
          </div>
        </div>
        <div className="session-stat-card">
          <div className="session-stat-icon scheduled">
            <CalendarDays size={18} />
          </div>
          <div>
            <strong>{counts.scheduled}</strong>
            <span>Terjadwal</span>
            <small>Siap dimulai</small>
          </div>
        </div>
        <div className="session-stat-card">
          <div className="session-stat-icon draft">
            <Archive size={18} />
          </div>
          <div>
            <strong>{archivedSessions.length}</strong>
            <span>Diarsipkan</span>
            <small>Tersimpan aman</small>
          </div>
        </div>
      </div>

      <div className="session-filters" aria-label="Filter sesi">
        <button
          type="button"
          className={`session-filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Aktif ({activeSessions.length})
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
        <button
          type="button"
          className={`session-filter-chip ${filter === 'archived' ? 'active' : ''}`}
          onClick={() => setFilter('archived')}
        >
          Diarsipkan ({archivedSessions.length})
        </button>
      </div>

      <section className="session-card-grid" aria-label="Daftar sesi game">
        {filteredSessions.map((session) => {
          const quiz = quizzes.find((item) => item.id === session.quizId)
          const status = STATUS_OPTIONS.find((item) => item.id === session.status)
          const isSawah = session.template === 'rebut_sawah'
          const primaryAction = session.diarsipkan
            ? { label: 'Pulihkan sesi', icon: ArchiveRestore, run: () => onRestore(session.id) }
            : {
                ongoing: {
                  label: 'Buka di SmartBoard',
                  icon: MonitorPlay,
                  run: () => onStart(session),
                },
                scheduled: {
                  label: 'Mulai sekarang',
                  icon: Play,
                  run: () => onStart(session),
                },
                completed: {
                  label: 'Lihat laporan',
                  icon: Gamepad2,
                  run: () => setReportSession(session),
                },
                draft: {
                  label: 'Lanjutkan',
                  icon: Pencil,
                  run: () => onEdit(session.id),
                },
              }[session.status]
          const PrimaryIcon = primaryAction?.icon

          return (
            <article
              key={session.id}
              className={`session-card session-card-${session.status}`}
              style={session.diarsipkan ? { opacity: 0.78 } : undefined}
            >
              <div className="session-card-top">
                <span
                  className={`session-template-badge ${isSawah ? 'badge-deep-blue' : `badge-${quiz?.accent || 'gradient'}`}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {isSawah ? <Grid3X3 size={12} /> : <Zap size={12} />}
                  {isSawah ? 'Rebut Sawah' : 'Speed Clash'}
                </span>
                <span className={`session-status status-${session.diarsipkan ? 'draft' : session.status}`}>
                  {session.diarsipkan ? 'Diarsipkan' : status?.label || session.status}
                </span>
              </div>

              <h2 className="session-card-title">{session.nama}</h2>
              <p className="session-card-subtitle">
                {quiz?.name || session.kuisJudul || session.bab} · mode{' '}
                {session.mode === 'arena' ? 'Arena' : 'Latihan'}
                {session.kodeRoom ? ` · Kode ${session.kodeRoom}` : ''}
              </p>

              <div className="session-card-details">
                <div>
                  <Users size={15} />
                  <span>
                    <small>Kelas</small>
                    <strong>{session.kelas || session.kelasNama || '—'}</strong>
                  </span>
                </div>
                <div>
                  <CalendarDays size={15} />
                  <span>
                    <small>Jadwal</small>
                    <strong>{formatSchedule(session.jadwal)}</strong>
                  </span>
                </div>
                <div>
                  <ClipboardList size={15} />
                  <span>
                    <small>Soal</small>
                    <strong>{session.jumlahSoal} soal</strong>
                  </span>
                </div>
                <div>
                  <Timer size={15} />
                  <span>
                    <small>Timer</small>
                    <strong>
                      {session.durasiDetik ? `${session.durasiDetik} dtk/soal` : 'Default soal'}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="session-card-actions">
                {primaryAction && (
                  <button
                    type="button"
                    className={`session-primary-action action-${session.diarsipkan ? 'scheduled' : session.status}`}
                    onClick={primaryAction.run}
                  >
                    <PrimaryIcon size={14} /> {primaryAction.label}
                  </button>
                )}
                {!session.diarsipkan && (
                  <>
                    <button
                      type="button"
                      className="session-small-action"
                      onClick={() => onEdit(session.id)}
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      className="session-small-action"
                      onClick={() => onDuplicate(session)}
                    >
                      <Copy size={12} /> Duplikat
                    </button>
                    {session.status !== 'ongoing' && (
                      <button
                        type="button"
                        className="session-small-action"
                        onClick={() => setPendingArchive(session)}
                      >
                        <Archive size={12} /> Arsipkan
                      </button>
                    )}
                  </>
                )}
              </div>
            </article>
          )
        })}
        {filteredSessions.length === 0 && (
          <div className="session-empty">
            {filter === 'archived'
              ? 'Belum ada sesi yang diarsipkan.'
              : 'Belum ada sesi pada filter ini.'}
          </div>
        )}
      </section>
    </div>
  )
}
