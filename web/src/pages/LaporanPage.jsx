import React, { useMemo, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Download,
  FileText,
  Lightbulb,
  Users,
} from 'lucide-react'
import {
  CLASS_ROSTER,
  KELAS_OPTIONS,
  STUDENT_LEADERBOARD,
} from '../data/questionsData'

const BLOOM_LEVELS = [
  { id: 'C1', color: '#2365d8' },
  { id: 'C2', color: '#4385f5' },
  { id: 'C3', color: '#7ab3ff' },
  { id: 'C4', color: '#ffb547' },
  { id: 'C5', color: '#ff8b31' },
  { id: 'C6', color: '#f06528' },
]

const DIFFICULTY_ORDER = { Sulit: 0, Sedang: 1, Mudah: 2 }

function getMonthKey(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatMonth(monthKey) {
  if (monthKey === 'all') return 'Semua periode'
  const date = new Date(`${monthKey}-01T00:00:00`)
  return Number.isNaN(date.getTime())
    ? monthKey
    : date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

function getBloomLevel(question) {
  return question?.bloom?.match(/C[1-6]/i)?.[0]?.toUpperCase() || ''
}

function getAccuracy(student) {
  const accuracy = Number.parseFloat(String(student.akurasi).replace('%', ''))
  return Number.isFinite(accuracy) ? accuracy : null
}

function getInitialPeriod(sessions) {
  const completedMonths = sessions
    .filter((session) => session.status === 'completed')
    .map((session) => getMonthKey(session.jadwal))
    .filter(Boolean)
    .sort()
  return completedMonths[completedMonths.length - 1] || getMonthKey(new Date())
}

function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
        .join(','),
    )
    .join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function LaporanPage({ questions, quizzes, sessions }) {
  const [selectedClass, setSelectedClass] = useState('all')
  const [selectedQuiz, setSelectedQuiz] = useState('all')
  const [selectedPeriod, setSelectedPeriod] = useState(() => getInitialPeriod(sessions))
  const [expandedQuestionId, setExpandedQuestionId] = useState(null)

  const classOptions = useMemo(
    () => [...new Set([
      ...CLASS_ROSTER.map((kelas) => kelas.nama),
      ...KELAS_OPTIONS,
      ...sessions.map((session) => session.kelas).filter(Boolean),
    ])],
    [sessions],
  )
  const periodOptions = useMemo(() => {
    const months = new Set([getMonthKey(new Date())])
    sessions.forEach((session) => {
      const month = getMonthKey(session.jadwal)
      if (month) months.add(month)
    })
    return [...months].sort().reverse()
  }, [sessions])

  const completedSessions = sessions.filter((session) => {
    if (session.status !== 'completed') return false
    if (selectedClass !== 'all' && session.kelas !== selectedClass) return false
    if (selectedQuiz !== 'all' && session.quizId !== selectedQuiz) return false
    return selectedPeriod === 'all' || getMonthKey(session.jadwal) === selectedPeriod
  })

  const scopedQuestions = questions.filter(
    (question) => selectedQuiz === 'all' || question.quizId === selectedQuiz,
  )
  const bloomCounts = BLOOM_LEVELS.map((level) => ({
    ...level,
    count: scopedQuestions.filter((question) => getBloomLevel(question) === level.id).length,
  }))
  const totalBloomQuestions = bloomCounts.reduce((total, level) => total + level.count, 0)
  let chartStop = 0
  const chartGradient = totalBloomQuestions
    ? bloomCounts
        .map((level) => {
          const start = chartStop
          chartStop += (level.count / totalBloomQuestions) * 100
          return `${level.color} ${start}% ${chartStop}%`
        })
        .join(', ')
    : '#e8edf7 0% 100%'

  const hotsCount = bloomCounts
    .filter((level) => ['C4', 'C5', 'C6'].includes(level.id))
    .reduce((total, level) => total + level.count, 0)
  const hotsPercentage = totalBloomQuestions
    ? Math.round((hotsCount / totalBloomQuestions) * 100)
    : 0

  const scopedStudents = STUDENT_LEADERBOARD
    .filter((student) => selectedClass === 'all' || student.kelas === selectedClass)
    .map((student) => ({ ...student, accuracyValue: getAccuracy(student) }))
  const validAccuracies = scopedStudents
    .map((student) => student.accuracyValue)
    .filter((accuracy) => accuracy !== null)
  const averageAccuracy = validAccuracies.length
    ? Math.round(validAccuracies.reduce((sum, accuracy) => sum + accuracy, 0) / validAccuracies.length)
    : null
  const studentsToReview = [...scopedStudents]
    .sort((a, b) => (a.accuracyValue ?? Infinity) - (b.accuracyValue ?? Infinity))
    .slice(0, 4)

  const questionPool = [...scopedQuestions].sort((a, b) => {
    const difficultyDifference =
      (DIFFICULTY_ORDER[a.kesulitan] ?? 3) - (DIFFICULTY_ORDER[b.kesulitan] ?? 3)
    if (difficultyDifference !== 0) return difficultyDifference
    return getBloomLevel(b).localeCompare(getBloomLevel(a))
  })
  const hardestQuestions = questionPool.slice(0, 5)
  const selectedQuizName = selectedQuiz === 'all'
    ? 'Semua kuis'
    : quizzes.find((quiz) => quiz.id === selectedQuiz)?.name || 'Kuis tidak tersedia'
  const selectedClassName = selectedClass === 'all' ? 'Semua kelas' : selectedClass
  const selectedPeriodName = formatMonth(selectedPeriod)

  const handleExcelExport = () => {
    const rows = [
      ['Laporan capaian belajar'],
      ['Kelas', selectedClassName],
      ['Kuis', selectedQuizName],
      ['Periode', selectedPeriodName],
      [],
      ['Ringkasan'],
      ['Sesi selesai', completedSessions.length],
      ['Rata-rata akurasi siswa (rekap umum)', averageAccuracy === null ? 'Belum tersedia' : `${averageAccuracy}%`],
      ['Partisipasi sesi', 'Belum tersedia'],
      ['Soal HOTS dalam bank', `${hotsCount} dari ${totalBloomQuestions} (${hotsPercentage}%)`],
      [],
      ['Sebaran soal per level Bloom', 'Jumlah soal'],
      ...bloomCounts.map((level) => [level.id, level.count]),
      [],
      ['Sesi selesai', 'Kelas', 'Kuis', 'Jadwal', 'Materi'],
      ...completedSessions.map((session) => [
        session.nama,
        session.kelas,
        quizzes.find((quiz) => quiz.id === session.quizId)?.name || 'Kuis tidak tersedia',
        session.jadwal || 'Tidak dijadwalkan',
        session.bab,
      ]),
      [],
      ['Soal dengan tingkat kesulitan tertinggi', 'Bloom', 'Kesulitan', 'Kuis'],
      ...hardestQuestions.map((question) => [
        question.teks,
        getBloomLevel(question),
        question.kesulitan || 'Tidak diketahui',
        quizzes.find((quiz) => quiz.id === question.quizId)?.name || 'Kuis tidak tersedia',
      ]),
    ]
    downloadCsv(`laporan-capaian-${selectedPeriod}.csv`, rows)
  }

  const handlePdfExport = () => window.print()

  return (
    <div className="page-container report-page" id="report-content">
      <header className="report-header">
        <div className="report-title-group">
          <div className="report-title-icon"><BarChart3 size={22} /></div>
          <div>
            <h1 className="page-title">Laporan</h1>
            <p>Capaian kelas per level Bloom, dan semua sesi yang sudah selesai.</p>
          </div>
        </div>
        <div className="report-export-actions">
          <button type="button" className="btn-outline" onClick={handleExcelExport}>
            <Download size={15} /> Ekspor Excel
          </button>
          <button type="button" className="btn-primary-blue" onClick={handlePdfExport}>
            <FileText size={15} /> Ekspor PDF
          </button>
        </div>
      </header>

      <section className="report-filters" aria-label="Filter laporan">
        <div className="field-group">
          <label className="field-label" htmlFor="report-class">Kelas</label>
          <select
            id="report-class"
            className="field-select"
            value={selectedClass}
            onChange={(event) => setSelectedClass(event.target.value)}
          >
            <option value="all">Semua kelas</option>
            {classOptions.map((kelas) => <option key={kelas} value={kelas}>{kelas}</option>)}
          </select>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="report-quiz">Kuis</label>
          <select
            id="report-quiz"
            className="field-select"
            value={selectedQuiz}
            onChange={(event) => setSelectedQuiz(event.target.value)}
          >
            <option value="all">Semua kuis</option>
            {quizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.name}</option>)}
          </select>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="report-period">Periode</label>
          <select
            id="report-period"
            className="field-select"
            value={selectedPeriod}
            onChange={(event) => setSelectedPeriod(event.target.value)}
          >
            <option value="all">Semua periode</option>
            {periodOptions.map((month) => (
              <option key={month} value={month}>{formatMonth(month)}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="report-stat-grid" aria-label="Ringkasan capaian">
        <article className="report-stat-card">
          <span className="report-stat-icon blue"><CalendarDays size={19} /></span>
          <div><span>Sesi dimainkan</span><strong>{completedSessions.length}</strong><small>Sesi selesai pada filter ini</small></div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon violet"><BarChart3 size={19} /></span>
          <div>
            <span>Rata-rata akurasi</span>
            <strong>{averageAccuracy === null ? '—' : `${averageAccuracy}%`}</strong>
            <small>Rekap siswa; tidak difilter periode atau kuis</small>
          </div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon green"><Users size={19} /></span>
          <div><span>Partisipasi</span><strong>—</strong><small>Data peserta per sesi belum tersedia</small></div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon orange"><BookOpen size={19} /></span>
          <div><span>Soal HOTS aktif</span><strong>{hotsPercentage}%</strong><small>{hotsCount} dari {totalBloomQuestions} soal bank</small></div>
        </article>
      </section>

      <div className="report-insight-grid">
        <section className="report-panel report-bloom-panel">
          <div className="report-panel-heading">
            <span className="report-heading-mark" />
            <div>
              <h2>Sebaran soal per level Bloom</h2>
              <p>{selectedQuizName} · Komposisi bank soal</p>
            </div>
          </div>
          <div className="report-bloom-content">
            <div
              className="report-donut"
              style={{ background: `conic-gradient(${chartGradient})` }}
              role="img"
              aria-label={`Sebaran ${totalBloomQuestions} soal menurut level Bloom`}
            >
              <div className="report-donut-center">
                <strong>{totalBloomQuestions}</strong>
                <span>soal aktif</span>
              </div>
            </div>
            <div className="report-bloom-legend">
              {bloomCounts.map((level) => {
                const percentage = totalBloomQuestions
                  ? Math.round((level.count / totalBloomQuestions) * 100)
                  : 0
                return (
                  <div key={level.id} className="report-bloom-legend-row">
                    <span><i style={{ background: level.color }} />{level.id}</span>
                    <strong>{percentage}%</strong>
                    <small>{level.count} soal</small>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="report-note">
            <Lightbulb size={17} />
            <span>
              Grafik ini menunjukkan komposisi soal dalam bank, bukan akurasi jawaban. Hasil benar/salah per level belum tersimpan.
            </span>
          </div>
        </section>

        <section className="report-panel report-students-panel">
          <div className="report-panel-heading">
            <span className="report-heading-icon"><Users size={18} /></span>
            <div>
              <h2>Akurasi siswa terendah</h2>
              <p>{selectedClassName} · data rekap siswa yang tersedia</p>
            </div>
          </div>
          {studentsToReview.length ? (
            <div className="report-student-list">
              {studentsToReview.map((student) => (
                <div className="report-student-row" key={`${student.kelas}-${student.rank}`}>
                  <span className="report-student-avatar">
                    {student.nama.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                  </span>
                  <div className="report-student-info">
                    <strong>{student.nama}</strong>
                    <span>Kelas {student.kelas} · skor {student.skor} poin</span>
                  </div>
                  <strong className="report-student-accuracy">
                    {student.accuracyValue === null ? '—' : `${student.accuracyValue}%`}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="report-empty-state">Belum ada data siswa untuk kelas ini.</div>
          )}
          <p className="report-data-note">
            Rekap akurasi siswa belum terhubung dengan filter periode dan kuis.
          </p>
        </section>
      </div>

      <section className="report-panel report-hardest-panel">
        <div className="report-panel-heading">
          <span className="report-heading-icon document"><FileText size={17} /></span>
          <div>
            <h2>Soal dengan tingkat kesulitan tertinggi</h2>
            <p>Diurutkan dari label kesulitan pada bank soal, bukan dari statistik jawaban.</p>
          </div>
        </div>
        <div className="report-question-table-wrap">
          <table className="report-question-table">
            <thead>
              <tr>
                <th>Soal</th>
                <th>Bloom</th>
                <th>Kesulitan</th>
                <th>Kuis</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {hardestQuestions.map((question) => {
                const quizName = quizzes.find((quiz) => quiz.id === question.quizId)?.name || 'Kuis tidak tersedia'
                const expanded = expandedQuestionId === question.id
                return (
                  <React.Fragment key={question.id}>
                    <tr>
                      <td>{question.teks}</td>
                      <td>{getBloomLevel(question) || '—'}</td>
                      <td>
                        <span className={`report-difficulty difficulty-${(question.kesulitan || '').toLowerCase()}`}>
                          {question.kesulitan || 'Tidak diketahui'}
                        </span>
                      </td>
                      <td>{quizName}</td>
                      <td>
                        <button
                          type="button"
                          className="report-question-link"
                          onClick={() => setExpandedQuestionId(expanded ? null : question.id)}
                        >
                          {expanded ? 'Tutup' : 'Lihat soal'}
                        </button>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="report-question-expanded">
                        <td colSpan="5">
                          <strong>{question.teks}</strong>
                          {question.pembahasan && <p>{question.pembahasan}</p>}
                          {question.kunci && <span>Kunci jawaban: {question.kunci}</span>}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
              {hardestQuestions.length === 0 && (
                <tr><td className="report-table-empty" colSpan="5">Tidak ada soal pada pilihan kuis ini.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-panel report-sessions-panel">
        <div className="report-panel-heading">
          <span className="report-heading-icon"><CalendarDays size={17} /></span>
          <div>
            <h2>Sesi yang sudah selesai</h2>
            <p>{selectedClassName} · {selectedQuizName} · {selectedPeriodName}</p>
          </div>
        </div>
        {completedSessions.length ? (
          <div className="report-completed-session-list">
            {completedSessions.map((session) => (
              <article key={session.id} className="report-completed-session">
                <div>
                  <strong>{session.nama}</strong>
                  <span>{session.bab} · {session.mode === 'arena' ? 'Arena' : 'Latihan'}</span>
                </div>
                <div>
                  <strong>{quizzes.find((quiz) => quiz.id === session.quizId)?.name || 'Kuis tidak tersedia'}</strong>
                  <span>{session.kelas}</span>
                </div>
                <time dateTime={session.jadwal || undefined}>{session.jadwal ? new Date(session.jadwal).toLocaleString('id-ID') : 'Jadwal tidak tersedia'}</time>
              </article>
            ))}
          </div>
        ) : (
          <div className="report-empty-state">Tidak ada sesi selesai pada filter ini.</div>
        )}
      </section>
    </div>
  )
}
