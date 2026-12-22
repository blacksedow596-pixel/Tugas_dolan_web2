import React, { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Download,
  FileText,
  Lightbulb,
  Trophy,
  Users,
} from 'lucide-react'
import { ambilDetailSesi, ambilLaporanKelas } from '../services/api'

const BLOOM_LEVELS = [
  { id: 'C1', color: '#6359C9' },
  { id: 'C2', color: '#8178D9' },
  { id: 'C3', color: '#A59EE8' },
  { id: 'C4', color: '#C7E3FA' },
  { id: 'C5', color: '#B6A8EE' },
  { id: 'C6', color: '#E5DFFC' },
]

const TEAM_LABELS = {
  A: 'Komering',
  B: 'Ogan',
  C: 'Lematang',
  D: 'Musi',
}

function getMonthKey(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getMonthRange(monthKey) {
  if (!monthKey || monthKey === 'all') return {}
  const [y, m] = monthKey.split('-').map(Number)
  if (!y || !m) return {}
  const lastDay = new Date(y, m, 0).getDate()
  return {
    dari: `${y}-${String(m).padStart(2, '0')}-01`,
    sampai: `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
  }
}

function formatMonth(monthKey) {
  if (monthKey === 'all') return 'Semua periode'
  const date = new Date(`${monthKey}-01T00:00:00`)
  return Number.isNaN(date.getTime())
    ? monthKey
    : date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

function clampPct(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.max(0, Math.min(100, Math.round(num)))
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

function aggregateReports(reports) {
  const bloomMap = Object.fromEntries(
    BLOOM_LEVELS.map((l) => [l.id, { bloom: l.id, jumlahJawaban: 0, benar: 0, akurasi: 0 }]),
  )
  let jumlahSesi = 0
  let totalSiswa = 0
  let totalJawaban = 0
  let totalBenar = 0
  let siswaBerpartisipasi = 0
  let jawabanHots = 0
  let benarHots = 0
  const lowStudentsMap = new Map()
  const hardestMap = new Map()

  reports.forEach((rep) => {
    if (!rep) return
    jumlahSesi += Number(rep.ringkasan?.jumlahSesi || 0)
    const jmlSiswaKelas = Number(rep.kelas?.jumlahSiswa || 0)
    totalSiswa += jmlSiswaKelas
    siswaBerpartisipasi += Math.round((Number(rep.ringkasan?.partisipasi || 0) / 100) * jmlSiswaKelas)

    ;(rep.akurasiBloom || []).forEach((b) => {
      const target = bloomMap[b.bloom]
      if (!target) return
      const j = Number(b.jumlahJawaban || 0)
      const bn = Number(b.benar || 0)
      target.jumlahJawaban += j
      target.benar += bn
      totalJawaban += j
      totalBenar += bn
      if (['C4', 'C5', 'C6'].includes(b.bloom)) {
        jawabanHots += j
        benarHots += bn
      }
    })

    ;(rep.siswaPerluPerhatian || []).forEach((s) => {
      lowStudentsMap.set(s.id, {
        ...s,
        kelasNama: rep.kelas?.nama || '',
      })
    })

    ;(rep.soalTersulit || []).forEach((q) => {
      const existing = hardestMap.get(q.id)
      const j = Number(q.jumlahJawaban || 0)
      const bn = Math.round((Number(q.akurasi || 0) / 100) * j)
      if (!existing) {
        hardestMap.set(q.id, {
          id: q.id,
          teks: q.teks,
          bloom: q.bloom,
          jumlahJawaban: j,
          benar: bn,
        })
      } else {
        existing.jumlahJawaban += j
        existing.benar += bn
      }
    })
  })

  const akurasiBloom = BLOOM_LEVELS.map((l) => {
    const b = bloomMap[l.id]
    return {
      ...b,
      akurasi: b.jumlahJawaban === 0 ? 0 : clampPct((b.benar / b.jumlahJawaban) * 100),
    }
  })

  const siswaPerluPerhatian = [...lowStudentsMap.values()]
    .sort((a, b) => Number(a.akurasi) - Number(b.akurasi))
    .slice(0, 6)

  const soalTersulit = [...hardestMap.values()]
    .map((q) => ({
      ...q,
      akurasi: q.jumlahJawaban === 0 ? 0 : clampPct((q.benar / q.jumlahJawaban) * 100),
    }))
    .sort((a, b) => a.akurasi - b.akurasi || b.jumlahJawaban - a.jumlahJawaban)
    .slice(0, 5)

  return {
    ringkasan: {
      jumlahSesi,
      jumlahJawaban: totalJawaban,
      rataRataAkurasi: totalJawaban === 0 ? null : clampPct((totalBenar / totalJawaban) * 100),
      partisipasi: totalSiswa === 0 ? 0 : clampPct((siswaBerpartisipasi / totalSiswa) * 100),
      akurasiHots: jawabanHots === 0 ? null : clampPct((benarHots / jawabanHots) * 100),
    },
    akurasiBloom,
    siswaPerluPerhatian,
    soalTersulit,
  }
}

export default function LaporanPage({
  questions = [],
  quizzes = [],
  sessions = [],
  classes = [],
}) {
  const [selectedClassId, setSelectedClassId] = useState('all')
  const [selectedQuiz, setSelectedQuiz] = useState('all')
  const [selectedPeriod, setSelectedPeriod] = useState('all')
  const [expandedQuestionId, setExpandedQuestionId] = useState(null)

  const [reportData, setReportData] = useState(null)
  const [loadingReport, setLoadingReport] = useState(false)
  const [reportError, setReportError] = useState('')

  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [sessionDetail, setSessionDetail] = useState(null)
  const [loadingSession, setLoadingSession] = useState(false)
  const [sessionError, setSessionError] = useState('')

  const periodOptions = useMemo(() => {
    const months = new Set([getMonthKey(new Date())])
    sessions.forEach((session) => {
      const month = getMonthKey(session.jadwal || session.rawJadwal)
      if (month) months.add(month)
    })
    return [...months].filter(Boolean).sort().reverse()
  }, [sessions])

  const completedSessions = useMemo(
    () =>
      sessions.filter((session) => {
        if (session.status !== 'completed') return false
        if (selectedClassId !== 'all' && String(session.kelasId) !== String(selectedClassId)) {
          return false
        }
        if (selectedQuiz !== 'all' && String(session.quizId) !== String(selectedQuiz)) return false
        return (
          selectedPeriod === 'all' ||
          getMonthKey(session.jadwal || session.rawJadwal) === selectedPeriod
        )
      }),
    [sessions, selectedClassId, selectedQuiz, selectedPeriod],
  )

  useEffect(() => {
    if (!classes.length) {
      setReportData(null)
      return
    }
    let active = true
    const range = getMonthRange(selectedPeriod)
    const targetIds =
      selectedClassId === 'all'
        ? classes.map((k) => k.id)
        : [Number(selectedClassId)].filter((n) => Number.isFinite(n) && n > 0)

    if (!targetIds.length) {
      setReportData(null)
      return
    }

    setLoadingReport(true)
    setReportError('')
    Promise.all(
      targetIds.map((id) =>
        ambilLaporanKelas(id, {
          kuisId: selectedQuiz !== 'all' ? selectedQuiz : undefined,
          ...range,
        }),
      ),
    )
      .then((results) => {
        if (!active) return
        setReportData(aggregateReports(results.filter(Boolean)))
      })
      .catch((err) => {
        if (!active) return
        setReportError(err.message || 'Gagal memuat data laporan dari server.')
        setReportData(null)
      })
      .finally(() => {
        if (active) setLoadingReport(false)
      })

    return () => {
      active = false
    }
  }, [classes, selectedClassId, selectedQuiz, selectedPeriod])

  useEffect(() => {
    if (!completedSessions.length) {
      setSelectedSessionId('')
      setSessionDetail(null)
      return
    }
    setSelectedSessionId((prev) =>
      completedSessions.some((s) => String(s.id) === String(prev))
        ? prev
        : String(completedSessions[0].id),
    )
  }, [completedSessions])

  useEffect(() => {
    if (!selectedSessionId) {
      setSessionDetail(null)
      return
    }
    let active = true
    setLoadingSession(true)
    setSessionError('')
    ambilDetailSesi(selectedSessionId)
      .then((detail) => {
        if (!active) return
        setSessionDetail(detail || null)
      })
      .catch((err) => {
        if (!active) return
        setSessionError(err.message || 'Gagal memuat peserta sesi.')
        setSessionDetail(null)
      })
      .finally(() => {
        if (active) setLoadingSession(false)
      })
    return () => {
      active = false
    }
  }, [selectedSessionId])

  const bloomRows = useMemo(() => {
    const apiBloom = reportData?.akurasiBloom || []
    return BLOOM_LEVELS.map((level) => {
      const found = apiBloom.find((b) => b.bloom === level.id)
      return {
        ...level,
        jumlahJawaban: Number(found?.jumlahJawaban || 0),
        benar: Number(found?.benar || 0),
        akurasi: clampPct(found?.akurasi || 0),
      }
    })
  }, [reportData])

  const totalAnswers = bloomRows.reduce((sum, l) => sum + l.jumlahJawaban, 0)
  let chartStop = 0
  const chartGradient = totalAnswers
    ? bloomRows
        .map((level) => {
          const start = chartStop
          chartStop += (level.jumlahJawaban / totalAnswers) * 100
          return `${level.color} ${start}% ${chartStop}%`
        })
        .join(', ')
    : '#e8edf7 0% 100%'

  const ringkasan = reportData?.ringkasan || {
    jumlahSesi: completedSessions.length,
    jumlahJawaban: 0,
    rataRataAkurasi: null,
    partisipasi: 0,
    akurasiHots: null,
  }
  const studentsToReview = reportData?.siswaPerluPerhatian || []
  const hardestQuestions = reportData?.soalTersulit || []
  const sessionParticipants = Array.isArray(sessionDetail?.peserta) ? sessionDetail.peserta : []

  const selectedClassName =
    selectedClassId === 'all'
      ? 'Semua kelas'
      : classes.find((k) => String(k.id) === String(selectedClassId))?.nama || 'Kelas'
  const selectedQuizName =
    selectedQuiz === 'all'
      ? 'Semua kuis'
      : quizzes.find((quiz) => String(quiz.id) === String(selectedQuiz))?.name || 'Kuis'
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
      ['Total jawaban', ringkasan.jumlahJawaban],
      ['Rata-rata akurasi', ringkasan.rataRataAkurasi === null ? 'Belum ada data' : `${ringkasan.rataRataAkurasi}%`],
      ['Partisipasi kelas', `${ringkasan.partisipasi}%`],
      ['Akurasi HOTS (C4–C6)', ringkasan.akurasiHots === null ? 'Belum ada data' : `${ringkasan.akurasiHots}%`],
      [],
      ['Akurasi per level Bloom', 'Jumlah jawaban', 'Benar', 'Akurasi (%)'],
      ...bloomRows.map((level) => [level.id, level.jumlahJawaban, level.benar, level.akurasi]),
      [],
      ['Siswa perlu perhatian', 'NIS', 'Kelas', 'Jumlah jawaban', 'Akurasi (%)'],
      ...studentsToReview.map((s) => [s.nama, s.nis, s.kelasNama || selectedClassName, s.jumlahJawaban, s.akurasi]),
      [],
      ['Soal tersulit', 'Bloom', 'Jumlah jawaban', 'Akurasi (%)'],
      ...hardestQuestions.map((q) => [q.teks, q.bloom, q.jumlahJawaban, q.akurasi]),
      [],
      ['Sesi selesai', 'Kelas', 'Kuis', 'Kode Room', 'Jadwal'],
      ...completedSessions.map((session) => [
        session.nama,
        session.kelas,
        quizzes.find((quiz) => String(quiz.id) === String(session.quizId))?.name || session.kuisJudul || '',
        session.kodeRoom || '',
        session.jadwal || 'Tidak dijadwalkan',
      ]),
    ]

    if (sessionDetail && sessionParticipants.length > 0) {
      rows.push(
        [],
        [`Hasil peserta sesi: ${sessionDetail.nama} (${sessionDetail.kodeRoom || ''})`],
        ['Peringkat', 'Nama siswa', 'Tim', 'Skor (Poin)'],
        ...sessionParticipants.map((p, i) => [
          i + 1,
          p.nama,
          TEAM_LABELS[p.tim] || p.tim || '-',
          p.poin,
        ]),
      )
    }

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
            <p>Capaian nyata siswa per level Bloom, soal tersulit, dan peringkat per sesi selesai.</p>
          </div>
        </div>
        <div className="report-export-actions">
          <button type="button" className="btn-outline" onClick={handleExcelExport}>
            <Download size={15} /> Ekspor Excel (CSV)
          </button>
          <button type="button" className="btn-primary-blue" onClick={handlePdfExport}>
            <FileText size={15} /> Ekspor PDF
          </button>
        </div>
      </header>

      {reportError && (
        <div className="kelas-form-error" role="alert" style={{ marginBottom: 14 }}>
          {reportError}
        </div>
      )}

      <section className="report-filters" aria-label="Filter laporan">
        <div className="field-group">
          <label className="field-label" htmlFor="report-class">Kelas</label>
          <select
            id="report-class"
            className="field-select"
            value={selectedClassId}
            onChange={(event) => setSelectedClassId(event.target.value)}
          >
            <option value="all">Semua kelas</option>
            {classes.map((kelas) => (
              <option key={kelas.id} value={String(kelas.id)}>
                {kelas.nama}
              </option>
            ))}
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
            {quizzes.map((quiz) => (
              <option key={quiz.id} value={String(quiz.id)}>
                {quiz.name}
              </option>
            ))}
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
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="report-stat-grid" aria-label="Ringkasan capaian">
        <article className="report-stat-card">
          <span className="report-stat-icon blue"><CalendarDays size={19} /></span>
          <div>
            <span>Sesi dimainkan</span>
            <strong>{completedSessions.length}</strong>
            <small>Sesi selesai pada filter ini</small>
          </div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon violet"><BarChart3 size={19} /></span>
          <div>
            <span>Rata-rata akurasi</span>
            <strong>
              {loadingReport ? '…' : ringkasan.rataRataAkurasi === null ? '—' : `${ringkasan.rataRataAkurasi}%`}
            </strong>
            <small>{ringkasan.jumlahJawaban} total jawaban siswa</small>
          </div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon green"><Users size={19} /></span>
          <div>
            <span>Partisipasi</span>
            <strong>{loadingReport ? '…' : `${ringkasan.partisipasi}%`}</strong>
            <small>Siswa yang sudah menjawab</small>
          </div>
        </article>
        <article className="report-stat-card">
          <span className="report-stat-icon orange"><BookOpen size={19} /></span>
          <div>
            <span>Akurasi HOTS</span>
            <strong>
              {loadingReport ? '…' : ringkasan.akurasiHots === null ? '—' : `${ringkasan.akurasiHots}%`}
            </strong>
            <small>Level kognitif C4–C6</small>
          </div>
        </article>
      </section>

      <div className="report-insight-grid">
        <section className="report-panel report-bloom-panel">
          <div className="report-panel-heading">
            <span className="report-heading-mark" />
            <div>
              <h2>Akurasi per level Bloom</h2>
              <p>{selectedClassName} · {selectedQuizName} · {selectedPeriodName}</p>
            </div>
          </div>
          <div className="report-bloom-content">
            <div
              className="report-donut"
              style={{ background: `conic-gradient(${chartGradient})` }}
              role="img"
              aria-label={`Sebaran ${totalAnswers} jawaban menurut level Bloom`}
            >
              <div className="report-donut-center">
                <strong>{totalAnswers}</strong>
                <span>jawaban</span>
              </div>
            </div>
            <div className="report-bloom-legend">
              {bloomRows.map((level) => (
                <div key={level.id} className="report-bloom-legend-row">
                  <span><i style={{ background: level.color }} />{level.id}</span>
                  <strong>{level.jumlahJawaban === 0 ? '—' : `${level.akurasi}%`}</strong>
                  <small>{level.jumlahJawaban} jawab</small>
                </div>
              ))}
            </div>
          </div>
          <div className="report-note">
            <Lightbulb size={17} />
            <span>
              {totalAnswers > 0
                ? 'Persentase menunjukkan akurasi jawaban benar siswa pada masing-masing level Bloom.'
                : 'Belum ada data jawaban siswa pada filter yang dipilih.'}
            </span>
          </div>
        </section>

        <section className="report-panel report-students-panel">
          <div className="report-panel-heading">
            <span className="report-heading-icon"><Users size={18} /></span>
            <div>
              <h2>Siswa perlu perhatian</h2>
              <p>{selectedClassName} · akurasi di bawah 60%</p>
            </div>
          </div>
          {loadingReport ? (
            <div className="report-empty-state">Memuat data siswa…</div>
          ) : studentsToReview.length ? (
            <div className="report-student-list">
              {studentsToReview.map((student) => (
                <div className="report-student-row" key={student.id}>
                  <span className="report-student-avatar">
                    {String(student.nama || 'S')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0] || '')
                      .join('')
                      .toUpperCase()}
                  </span>
                  <div className="report-student-info">
                    <strong>{student.nama}</strong>
                    <span>
                      {student.kelasNama ? `Kelas ${student.kelasNama} · ` : ''}
                      NIS {student.nis} · {student.jumlahJawaban} jawaban
                    </span>
                  </div>
                  <strong className="report-student-accuracy">{clampPct(student.akurasi)}%</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="report-empty-state">
              {totalAnswers === 0
                ? 'Belum ada data jawaban siswa.'
                : 'Semua siswa pada filter ini mencapai akurasi ≥ 60%.'}
            </div>
          )}
        </section>
      </div>

      <section className="report-panel report-hardest-panel">
        <div className="report-panel-heading">
          <span className="report-heading-icon document"><FileText size={17} /></span>
          <div>
            <h2>Soal tersulit berdasarkan jawaban siswa</h2>
            <p>Diurutkan dari persentase benar terendah.</p>
          </div>
        </div>
        <div className="report-question-table-wrap">
          <table className="report-question-table">
            <thead>
              <tr>
                <th>Soal</th>
                <th>Bloom</th>
                <th>Jumlah jawab</th>
                <th>Akurasi</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {hardestQuestions.map((question) => {
                const detail = questions.find((q) => String(q.id) === String(question.id))
                const expanded = expandedQuestionId === question.id
                return (
                  <React.Fragment key={question.id}>
                    <tr>
                      <td>{question.teks}</td>
                      <td>{question.bloom || '—'}</td>
                      <td>{question.jumlahJawaban}</td>
                      <td>
                        <span
                          className={`report-difficulty difficulty-${
                            question.akurasi < 40 ? 'sulit' : question.akurasi < 70 ? 'sedang' : 'mudah'
                          }`}
                        >
                          {clampPct(question.akurasi)}%
                        </span>
                      </td>
                      <td>
                        {detail && (
                          <button
                            type="button"
                            className="report-question-link"
                            onClick={() => setExpandedQuestionId(expanded ? null : question.id)}
                          >
                            {expanded ? 'Tutup' : 'Lihat soal'}
                          </button>
                        )}
                      </td>
                    </tr>
                    {expanded && detail && (
                      <tr className="report-question-expanded">
                        <td colSpan="5">
                          <strong>{detail.teks}</strong>
                          {detail.pembahasan && <p>{detail.pembahasan}</p>}
                          {detail.kunci && <span>Kunci jawaban: {detail.kunci}</span>}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
              {hardestQuestions.length === 0 && (
                <tr>
                  <td className="report-table-empty" colSpan="5">
                    {loadingReport ? 'Memuat soal…' : 'Belum ada data jawaban untuk menampilkan soal tersulit.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-panel report-sessions-panel">
        <div className="report-panel-heading">
          <span className="report-heading-icon"><Trophy size={17} /></span>
          <div>
            <h2>Sesi selesai & peringkat peserta</h2>
            <p>{selectedClassName} · {selectedQuizName} · {selectedPeriodName}</p>
          </div>
        </div>
        {completedSessions.length ? (
          <>
            <div className="report-completed-session-list">
              {completedSessions.map((session) => {
                const isSelected = String(session.id) === String(selectedSessionId)
                return (
                  <article
                    key={session.id}
                    className="report-completed-session"
                    onClick={() => setSelectedSessionId(String(session.id))}
                    style={{
                      cursor: 'pointer',
                      border: isSelected ? '1.5px solid var(--deep-blue-600)' : undefined,
                      background: isSelected ? 'var(--deep-blue-50)' : undefined,
                    }}
                  >
                    <div>
                      <strong>{session.nama}</strong>
                      <span>
                        {session.kodeRoom ? `Kode ${session.kodeRoom} · ` : ''}
                        {session.mode === 'arena' ? 'Arena' : 'Latihan'}
                      </span>
                    </div>
                    <div>
                      <strong>
                        {quizzes.find((quiz) => String(quiz.id) === String(session.quizId))?.name ||
                          session.kuisJudul ||
                          'Kuis'}
                      </strong>
                      <span>{session.kelas}</span>
                    </div>
                    <time dateTime={session.jadwal || undefined}>
                      {session.jadwal ? new Date(session.jadwal).toLocaleString('id-ID') : 'Selesai'}
                    </time>
                  </article>
                )
              })}
            </div>

            <div style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: 15, margin: '0 0 10px', color: 'var(--deep-blue-900)' }}>
                Peringkat peserta: {sessionDetail?.nama || 'Pilih sesi di atas'}
              </h3>
              {sessionError && (
                <div className="kelas-form-error" role="alert" style={{ marginBottom: 10 }}>
                  {sessionError}
                </div>
              )}
              {loadingSession ? (
                <div className="report-empty-state">Memuat peringkat peserta…</div>
              ) : sessionParticipants.length ? (
                <div className="report-question-table-wrap">
                  <table className="report-question-table">
                    <thead>
                      <tr>
                        <th>Peringkat</th>
                        <th>Nama siswa</th>
                        <th>Tim</th>
                        <th>Skor (poin)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessionParticipants.map((p, index) => (
                        <tr key={p.siswaId}>
                          <td><strong>#{index + 1}</strong></td>
                          <td>{p.nama}</td>
                          <td>{TEAM_LABELS[p.tim] || p.tim || '—'}</td>
                          <td><strong>{Number(p.poin || 0)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="report-empty-state">Belum ada data peserta untuk sesi ini.</div>
              )}
            </div>
          </>
        ) : (
          <div className="report-empty-state">Belum ada data sesi selesai pada filter ini.</div>
        )}
      </section>
    </div>
  )
}
