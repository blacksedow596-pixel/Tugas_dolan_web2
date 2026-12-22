import React, { useState, useEffect, useCallback } from 'react'
import {
  Users,
  ArrowRight,
  Sparkles,
  ArrowLeft,
  Plus,
  Upload,
  Shuffle,
  Pencil,
  Trash2,
  Search,
} from 'lucide-react'
import { GAME_TEMPLATES } from '../data/questionsData'
import {
  ambilDaftarKelas,
  buatKelas,
  ubahKelas,
  hapusKelas,
  ambilSiswaKelas,
  tambahSiswa,
  ubahSiswa,
  hapusSiswa,
  acakTim,
} from '../services/api'

const TEAM_OPTIONS = [
  { code: 'A', label: 'Komering' },
  { code: 'B', label: 'Ogan' },
  { code: 'C', label: 'Lematang' },
  { code: 'D', label: 'Musi' },
]

const getTeamLabel = (codeOrName) => {
  const found = TEAM_OPTIONS.find(
    (t) => t.code === codeOrName || t.label.toLowerCase() === String(codeOrName || '').toLowerCase(),
  )
  return found ? found.label : 'Komering'
}

const getTeamCode = (codeOrName) => {
  const found = TEAM_OPTIONS.find(
    (t) => t.code === codeOrName || t.label.toLowerCase() === String(codeOrName || '').toLowerCase(),
  )
  return found ? found.code : 'A'
}

export function BerandaPage({
  questions = [],
  quizzes = GAME_TEMPLATES,
  sessions = [],
  classes = [],
  teacherName = 'Guru',
  onNavigate,
}) {
  const activeQuizzes = quizzes.filter((q) => !q.diarsipkan)
  const activeQuizIds = new Set(activeQuizzes.map((q) => q.id))
  const activeQuestionsCount = questions.filter((q) => activeQuizIds.has(q.quizId)).length
  const activeSessionsCount = sessions.filter((s) => !s.diarsipkan).length
  const totalStudents = classes.reduce((sum, k) => sum + Number(k.jumlahSiswa || 0), 0)

  return (
    <div className="page-container">
      <div className="hero-card" style={{ marginBottom: 20 }}>
        <div className="hero-content" style={{ maxWidth: 560 }}>
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            Selamat datang kembali, {teacherName}
          </div>
          <h1 className="hero-title">Ringkasan Mengajar & Arena Kuis</h1>
          <p className="hero-subtitle">
            Saat ini tersedia <strong>{activeQuestionsCount} soal</strong> aktif di dalam{' '}
            <strong>{activeQuizzes.length} kuis game</strong>,{' '}
            <strong>{activeSessionsCount} sesi</strong>, dan{' '}
            <strong>{totalStudents} siswa</strong> terdaftar.
          </p>
          <div className="hero-actions" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary-blue"
              onClick={() => onNavigate('buat-kuis')}
            >
              <Plus size={15} />
              Buat Kuis
            </button>
            <button
              type="button"
              className="btn-pink"
              onClick={() => onNavigate('buat-sesi')}
            >
              Mulai Sesi
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => onNavigate('dashboard')}
            >
              Buka Bank Soal
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => onNavigate('tambah-soal')}
            >
              Tambah Soal Baru
            </button>
          </div>
        </div>
      </div>

      <div className="stats-row" style={{ marginBottom: 20 }}>
        <div className="stat-card" style={{ flexDirection: 'column', gap: 6 }}>
          <div className="stat-label">Kuis Aktif</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--deep-blue-900)' }}>
            {activeQuizzes.length}
          </div>
          <span className="pill pill-blue">{activeQuestionsCount} Soal Aktif</span>
        </div>
        <div className="stat-card" style={{ flexDirection: 'column', gap: 6 }}>
          <div className="stat-label">Sesi Game</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--deep-blue-900)' }}>
            {activeSessionsCount}
          </div>
          <span className="pill pill-pink">
            {sessions.filter((s) => !s.diarsipkan && s.status === 'ongoing').length} Berlangsung
          </span>
        </div>
        <div className="stat-card" style={{ flexDirection: 'column', gap: 6 }}>
          <div className="stat-label">Total Siswa</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--deep-blue-900)' }}>
            {totalStudents}
          </div>
          <span className="pill pill-blue">{classes.length} Kelas</span>
        </div>
      </div>

      <div className="stats-row">
        {activeQuizzes.map((tpl) => {
          const count = questions.filter((q) => q.quizId === tpl.id).length
          return (
            <div key={tpl.id} className="stat-card" style={{ flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className={`quiz-code-badge badge-${tpl.accent}`} style={{ width: 44, height: 44, fontSize: 15 }}>
                  {tpl.code}
                </div>
                <div>
                  <div className="stat-label">{tpl.name}</div>
                  <span className="pill pill-pink">{count} Soal Tersedia</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
                {tpl.shortDesc}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
export function KelasPage({ onNotify, onClassesChanged }) {
  const [classes, setClasses] = useState([])
  const [selectedClassId, setSelectedClassId] = useState(null)
  const [students, setStudents] = useState([])
  const [loadingClasses, setLoadingClasses] = useState(true)
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [searchStudent, setSearchStudent] = useState('')
  const [editor, setEditor] = useState(null)
  const [formValues, setFormValues] = useState({
    nama: '',
    tahunAjaran: '',
    nis: '',
    classId: '',
    timDefault: 'A',
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const muatKelas = useCallback(async (keepId) => {
    setLoadingClasses(true)
    setLoadError('')
    try {
      const data = await ambilDaftarKelas()
      const list = Array.isArray(data) ? data : []
      setClasses(list)
      setSelectedClassId((prev) => {
        const target = keepId ?? prev
        if (target && list.some((k) => k.id === target)) return target
        return list[0]?.id ?? null
      })
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat daftar kelas dari server.')
    } finally {
      setLoadingClasses(false)
    }
  }, [])

  const muatSiswa = useCallback(async (kelasId) => {
    if (!kelasId) {
      setStudents([])
      return
    }
    setLoadingStudents(true)
    setLoadError('')
    try {
      const data = await ambilSiswaKelas(kelasId)
      setStudents(Array.isArray(data) ? data : [])
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat daftar siswa.')
      setStudents([])
    } finally {
      setLoadingStudents(false)
    }
  }, [])

  useEffect(() => {
    muatKelas()
  }, [muatKelas])

  useEffect(() => {
    muatSiswa(selectedClassId)
  }, [selectedClassId, muatSiswa])

  const selectedClass = classes.find((kelas) => kelas.id === selectedClassId)
  const query = searchStudent.trim().toLowerCase()
  const filteredStudents = students.filter(
    (s) =>
      !query ||
      String(s.nama || '').toLowerCase().includes(query) ||
      String(s.nis || '').toLowerCase().includes(query),
  )

  const openClassForm = (mode) => {
    const kelas = mode === 'edit' ? selectedClass : null
    setFormValues({
      nama: kelas?.nama || '',
      tahunAjaran: kelas?.tahunAjaran || '',
      nis: '',
      classId: selectedClassId || '',
      timDefault: 'A',
    })
    setFormError('')
    setEditor({ type: 'class', mode, id: kelas?.id })
  }

  const openStudentForm = (mode, student = null) => {
    setFormValues({
      nama: student?.nama || '',
      tahunAjaran: '',
      nis: student?.nis || '',
      classId: student?.kelasId || selectedClassId || classes[0]?.id || '',
      timDefault: student ? getTeamCode(student.timDefault) : TEAM_OPTIONS[students.length % 4].code,
    })
    setFormError('')
    setEditor({ type: 'student', mode, id: student?.id })
  }

  const updateFormField = (event) => {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  const saveClass = async (event) => {
    event.preventDefault()
    if (saving) return
    const nama = formValues.nama.trim()
    if (!nama) {
      setFormError('Nama kelas wajib diisi.')
      return
    }
    const duplicate = classes.some(
      (kelas) =>
        kelas.id !== editor.id && kelas.nama.trim().toLowerCase() === nama.toLowerCase(),
    )
    if (duplicate) {
      setFormError('Nama kelas tersebut sudah digunakan.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        nama,
        tahunAjaran: formValues.tahunAjaran.trim() || undefined,
      }
      if (editor.mode === 'edit') {
        await ubahKelas(editor.id, payload)
        await muatKelas(editor.id)
        onNotify('Nama kelas berhasil diperbarui.')
      } else {
        const created = await buatKelas(payload)
        await muatKelas(created?.id)
        onNotify(`Kelas ${nama} berhasil ditambahkan.`)
      }
      onClassesChanged?.()
      setEditor(null)
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan kelas ke server.')
    } finally {
      setSaving(false)
    }
  }

  const confirmDeleteClass = async () => {
    if (saving || !selectedClass) return
    setSaving(true)
    setFormError('')
    try {
      await hapusKelas(selectedClass.id)
      onNotify(`Kelas ${selectedClass.nama} berhasil dihapus.`)
      setEditor(null)
      await muatKelas()
      onClassesChanged?.()
    } catch (err) {
      setFormError(err.message || 'Gagal menghapus kelas.')
    } finally {
      setSaving(false)
    }
  }

  const saveStudent = async (event) => {
    event.preventDefault()
    if (saving) return
    const nama = formValues.nama.trim()
    const nis = formValues.nis.trim()
    if (!nama || !nis || !formValues.classId || !formValues.timDefault) {
      setFormError('Nama, NIS, kelas, dan tim default wajib diisi.')
      return
    }

    const duplicateLocal =
      Number(formValues.classId) === Number(selectedClassId) &&
      students.some((student) => student.id !== editor.id && String(student.nis) === nis)
    if (duplicateLocal) {
      setFormError(`NIS ${nis} sudah terdaftar di kelas ini.`)
      return
    }

    setSaving(true)
    try {
      const payload = { nama, nis, timDefault: formValues.timDefault }
      if (editor.mode === 'edit') {
        await ubahSiswa(editor.id, payload)
        onNotify('Data siswa berhasil diperbarui.')
      } else {
        await tambahSiswa(formValues.classId, payload)
        const targetClass = classes.find((k) => Number(k.id) === Number(formValues.classId))
        onNotify(`${nama} berhasil ditambahkan ke ${targetClass?.nama || 'kelas'}.`)
      }
      const nextClassId = Number(formValues.classId)
      await muatKelas(nextClassId)
      await muatSiswa(nextClassId)
      onClassesChanged?.()
      setEditor(null)
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data siswa.')
    } finally {
      setSaving(false)
    }
  }

  const confirmDeleteStudent = async () => {
    if (saving) return
    setSaving(true)
    try {
      await hapusSiswa(editor.id)
      onNotify(`${editor.studentName} berhasil dihapus.`)
      setEditor(null)
      await muatKelas(selectedClassId)
      await muatSiswa(selectedClassId)
      onClassesChanged?.()
    } catch (err) {
      setFormError(err.message || 'Gagal menghapus siswa.')
    } finally {
      setSaving(false)
    }
  }

  const shuffleTeams = async () => {
    if (!selectedClassId || !students.length || saving) {
      if (!students.length) onNotify('Belum ada siswa untuk dibagi ke tim.')
      return
    }
    setSaving(true)
    try {
      const updated = await acakTim(selectedClassId)
      setStudents(Array.isArray(updated) ? updated : [])
      onNotify('Siswa berhasil dibagi ke tim secara acak.')
    } catch (err) {
      onNotify(err.message || 'Gagal mengacak tim.')
    } finally {
      setSaving(false)
    }
  }

  const importCsv = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !selectedClass || saving) return

    let lines
    try {
      lines = (await file.text()).split(/\r?\n/).filter((line) => line.trim())
    } catch {
      onNotify('File CSV tidak dapat dibaca.')
      return
    }
    const parsed = lines
      .slice(1)
      .map((line, index) => {
        const [nama, nis] = line.split(',').map((value) => value.trim())
        return { nama, nis, index }
      })
      .filter((student) => student.nama && student.nis)

    if (!parsed.length) {
      onNotify('CSV kosong atau formatnya tidak valid. Gunakan kolom Nama,NIS.')
      return
    }

    const existingNis = new Set(students.map((s) => String(s.nis)))
    let added = 0
    let skipped = 0
    setSaving(true)
    try {
      for (const item of parsed) {
        if (existingNis.has(item.nis)) {
          skipped += 1
          continue
        }
        try {
          await tambahSiswa(selectedClass.id, {
            nama: item.nama,
            nis: item.nis,
            timDefault: TEAM_OPTIONS[(students.length + added) % 4].code,
          })
          existingNis.add(item.nis)
          added += 1
        } catch {
          skipped += 1
        }
      }
      await muatKelas(selectedClass.id)
      await muatSiswa(selectedClass.id)
      onClassesChanged?.()
      onNotify(
        skipped > 0
          ? `${added} siswa diimpor, ${skipped} dilewati (duplikat/tidak valid).`
          : `${added} siswa berhasil diimpor.`,
      )
    } finally {
      setSaving(false)
    }
  }

  if (editor) {
    const isClassForm = editor.type === 'class'
    const isStudentForm = editor.type === 'student'
    const isDeleteStudent = editor.type === 'delete-student'
    const isDeleteClass = editor.type === 'delete-class'
    const title = isClassForm
      ? `${editor.mode === 'edit' ? 'Edit' : 'Tambah'} kelas`
      : isDeleteClass
        ? 'Hapus kelas'
        : isDeleteStudent
          ? 'Hapus siswa'
          : `${editor.mode === 'edit' ? 'Edit' : 'Tambah'} siswa`

    return (
      <div className="page-container kelas-page kelas-editor-page">
        <button type="button" className="back-link" onClick={() => setEditor(null)}>
          <ArrowLeft size={15} /> Kembali ke Kelas & siswa
        </button>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">{title}</h1>
            <span className="kelas-editor-subtitle">
              {isClassForm
                ? 'Atur informasi kelas yang tersimpan di database.'
                : isDeleteClass
                  ? 'Periksa kembali jumlah siswa dan sesi sebelum menghapus kelas.'
                  : isDeleteStudent
                    ? 'Periksa kembali siswa yang akan dihapus dari kelas.'
                    : 'Lengkapi informasi siswa dan tentukan tim defaultnya.'}
            </span>
          </div>
        </div>

        {isClassForm && (
          <form className="form-card kelas-editor-card" onSubmit={saveClass} noValidate>
            <h2 className="form-card-title"><Users size={17} /> Informasi kelas</h2>
            <div className="kelas-editor-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="class-name">Nama kelas *</label>
                <input
                  id="class-name"
                  name="nama"
                  className="field-input"
                  required
                  aria-invalid={Boolean(formError && !formValues.nama.trim())}
                  style={formError && !formValues.nama.trim() ? { borderColor: 'var(--pink-500)' } : undefined}
                  placeholder="Contoh: XI IPA 2"
                  value={formValues.nama}
                  onChange={updateFormField}
                  autoFocus
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="class-year">Tahun ajaran (opsional)</label>
                <input
                  id="class-year"
                  name="tahunAjaran"
                  className="field-input"
                  placeholder="Contoh: 2026/2027"
                  value={formValues.tahunAjaran}
                  onChange={updateFormField}
                />
              </div>
            </div>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)} disabled={saving}>Batal</button>
              <button type="submit" className="btn-primary-blue" disabled={saving}>
                {saving ? 'Menyimpan...' : editor.mode === 'edit' ? 'Simpan perubahan' : 'Tambah kelas'}
              </button>
            </div>
          </form>
        )}

        {isStudentForm && (
          <form className="form-card kelas-editor-card" onSubmit={saveStudent} noValidate>
            <h2 className="form-card-title"><Users size={17} /> Informasi siswa</h2>
            <div className="kelas-editor-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="student-name">Nama siswa *</label>
                <input
                  id="student-name"
                  name="nama"
                  className="field-input"
                  required
                  placeholder="Masukkan nama lengkap"
                  value={formValues.nama}
                  onChange={updateFormField}
                  autoFocus
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-nis">NIS *</label>
                <input
                  id="student-nis"
                  name="nis"
                  className="field-input"
                  required
                  placeholder="Masukkan NIS"
                  value={formValues.nis}
                  onChange={updateFormField}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-class">Kelas *</label>
                <select
                  id="student-class"
                  name="classId"
                  className="field-select"
                  value={formValues.classId}
                  onChange={updateFormField}
                  disabled={editor.mode === 'edit'}
                >
                  <option value="">Pilih kelas</option>
                  {classes.map((kelas) => (
                    <option key={kelas.id} value={kelas.id}>{kelas.nama}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-team">Tim default *</label>
                <select
                  id="student-team"
                  name="timDefault"
                  className="field-select"
                  value={formValues.timDefault}
                  onChange={updateFormField}
                >
                  {TEAM_OPTIONS.map((team) => (
                    <option key={team.code} value={team.code}>{team.label} (Tim {team.code})</option>
                  ))}
                </select>
              </div>
            </div>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)} disabled={saving}>Batal</button>
              <button type="submit" className="btn-primary-blue" disabled={saving}>
                {saving ? 'Menyimpan...' : editor.mode === 'edit' ? 'Simpan perubahan' : 'Tambah siswa'}
              </button>
            </div>
          </form>
        )}

        {isDeleteStudent && (
          <div className="form-card kelas-editor-card">
            <h2 className="form-card-title"><Trash2 size={17} /> Konfirmasi penghapusan</h2>
            <p className="kelas-delete-copy">
              Hapus <strong>{editor.studentName}</strong> dari kelas ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)} disabled={saving}>Batal</button>
              <button type="button" className="kelas-confirm-delete" onClick={confirmDeleteStudent} disabled={saving}>
                {saving ? 'Menghapus...' : 'Hapus siswa'}
              </button>
            </div>
          </div>
        )}

        {isDeleteClass && selectedClass && (
          <div className="form-card kelas-editor-card">
            <h2 className="form-card-title"><Trash2 size={17} /> Konfirmasi hapus kelas</h2>
            <p className="kelas-delete-copy">
              Hapus kelas <strong>{selectedClass.nama}</strong>?
              {students.length > 0 && (
                <>
                  {' '}Peringatan: kelas ini masih berisi <strong>{students.length} siswa</strong>. Server akan menolak penghapusan sampai semua siswa dihapus terlebih dahulu.
                </>
              )}
            </p>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)} disabled={saving}>Batal</button>
              <button type="button" className="kelas-confirm-delete" onClick={confirmDeleteClass} disabled={saving}>
                {saving ? 'Menghapus...' : 'Hapus kelas'}
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="page-container kelas-page">
      <header className="kelas-heading">
        <h1 className="page-title">Kelas & siswa</h1>
        <p>Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.</p>
      </header>

      {loadError && (
        <div className="kelas-form-error" role="alert" style={{ marginBottom: 14 }}>
          {loadError}
        </div>
      )}

      <div className="kelas-layout">
        <section className="kelas-list" aria-labelledby="kelas-saya-title">
          <div className="kelas-list-heading">
            <h2 id="kelas-saya-title">Kelas saya</h2>
            <button type="button" className="kelas-add-button" onClick={() => openClassForm('add')}>
              <Plus size={13} /> Kelas
            </button>
          </div>
          <div className="kelas-cards">
            {loadingClasses ? (
              <div className="siswa-empty-state">Memuat daftar kelas…</div>
            ) : classes.length ? (
              classes.map((kelas) => (
                <button
                  type="button"
                  key={kelas.id}
                  className={`kelas-card ${selectedClassId === kelas.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedClassId(kelas.id)
                    setSearchStudent('')
                  }}
                  aria-pressed={selectedClassId === kelas.id}
                >
                  <span className="kelas-card-top">
                    <strong>{kelas.nama}</strong>
                    <small>{Number(kelas.jumlahSiswa ?? 0)} siswa</small>
                  </span>
                  <span className="kelas-code">
                    Kode bergabung: <strong>{kelas.kodeGabung}</strong>
                  </span>
                </button>
              ))
            ) : (
              <div className="siswa-empty-state">Belum ada kelas.</div>
            )}
          </div>
        </section>

        <section className="siswa-panel" aria-label="Daftar siswa">
          {selectedClass ? (
            <>
              <div className="siswa-panel-heading">
                <div>
                  <h2>{selectedClass.nama}</h2>
                  <p>
                    {selectedClass.tahunAjaran ? `${selectedClass.tahunAjaran} · ` : ''}
                    {students.length} siswa · kode bergabung {selectedClass.kodeGabung}
                  </p>
                </div>
              </div>
              <div className="siswa-actions">
                <button type="button" className="btn-outline" onClick={() => openClassForm('edit')}>Edit kelas</button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setFormError('')
                    setEditor({ type: 'delete-class', id: selectedClass.id })
                  }}
                >
                  <Trash2 size={13} /> Hapus kelas
                </button>
                <label className="btn-outline siswa-import">
                  <Upload size={13} /> Impor CSV
                  <input type="file" accept=".csv,text/csv" onChange={importCsv} disabled={saving} />
                </label>
                <button type="button" className="btn-outline" onClick={shuffleTeams} disabled={saving}>
                  <Shuffle size={13} /> Bagi tim acak
                </button>
                <button type="button" className="btn-primary-blue" onClick={() => openStudentForm('add')}>
                  <Plus size={13} /> Tambah siswa
                </button>
              </div>

              <div style={{ position: 'relative', marginBottom: 14 }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-soft)',
                  }}
                />
                <input
                  type="text"
                  className="field-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Cari nama siswa atau NIS..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  aria-label="Cari siswa"
                />
              </div>

              <div className="siswa-table-wrap">
                <table className="siswa-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Nama</th>
                      <th>NIS</th>
                      <th>Tim default</th>
                      <th>Akun</th>
                      <th aria-label="Aksi" />
                    </tr>
                  </thead>
                  <tbody>
                    {loadingStudents ? (
                      <tr>
                        <td className="siswa-empty" colSpan="6">Memuat daftar siswa…</td>
                      </tr>
                    ) : filteredStudents.length ? (
                      filteredStudents.map((student, index) => {
                        const teamLabel = getTeamLabel(student.timDefault)
                        const isActive = student.statusAkun === 'aktif'
                        return (
                          <tr key={student.id}>
                            <td>{index + 1}</td>
                            <td className="siswa-name">{student.nama}</td>
                            <td>{student.nis}</td>
                            <td>
                              <span className={`team-badge team-${teamLabel.toLowerCase()}`}>
                                {teamLabel}
                              </span>
                            </td>
                            <td className={isActive ? 'account-active' : 'account-pending'}>
                              {isActive ? 'Aktif' : 'Belum login'}
                            </td>
                            <td>
                              <div className="siswa-row-actions">
                                <button
                                  type="button"
                                  className="student-edit-button"
                                  onClick={() => openStudentForm('edit', student)}
                                  aria-label={`Edit ${student.nama}`}
                                >
                                  <Pencil size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="student-delete-button"
                                  onClick={() => {
                                    setFormError('')
                                    setEditor({ type: 'delete-student', id: student.id, studentName: student.nama })
                                  }}
                                  aria-label={`Hapus ${student.nama}`}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    ) : (
                      <tr>
                        <td className="siswa-empty" colSpan="6">
                          {query
                            ? 'Tidak ada siswa yang cocok dengan pencarian.'
                            : 'Belum ada data siswa di kelas ini.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="siswa-empty-state">Belum ada kelas. Tambahkan kelas untuk mulai mengelola siswa.</div>
          )}
        </section>
      </div>
    </div>
  )
}
