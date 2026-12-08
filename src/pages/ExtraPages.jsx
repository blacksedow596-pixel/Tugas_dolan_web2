import React, { useState } from 'react'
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
} from 'lucide-react'
import { CLASS_ROSTER, GAME_TEMPLATES } from '../data/questionsData'

const INITIAL_STUDENTS = [
  { id: 's1', nama: 'Rara Anggraini', nis: '20261040', tim: 'Komering', akun: 'Aktif' },
  { id: 's2', nama: 'Dimas Saputra', nis: '20261041', tim: 'Ogan', akun: 'Aktif' },
  { id: 's3', nama: 'Salsabila Putri', nis: '20261042', tim: 'Lematang', akun: 'Aktif' },
  { id: 's4', nama: 'Fajar Ramadhan', nis: '20261043', tim: 'Musi', akun: 'Belum login' },
  { id: 's5', nama: 'Nadia Kusuma', nis: '20261044', tim: 'Komering', akun: 'Aktif' },
  { id: 's6', nama: 'Bagas Pratama', nis: '20261045', tim: 'Ogan', akun: 'Aktif' },
  { id: 's7', nama: 'Intan Permata', nis: '20261046', tim: 'Lematang', akun: 'Aktif' },
  { id: 's8', nama: 'Rizky Maulana', nis: '20261047', tim: 'Musi', akun: 'Aktif' },
]

const TEAM_NAMES = ['Komering', 'Ogan', 'Lematang', 'Musi']

export function BerandaPage({ questions, quizzes = GAME_TEMPLATES, onNavigate }) {
  return (
    <div className="page-container">
      <div className="hero-card" style={{ marginBottom: 20 }}>
        <div className="hero-content" style={{ maxWidth: 520 }}>
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            Selamat datang kembali, Guru Matematika
          </div>
          <h1 className="hero-title">Ringkasan Mengajar & Arena Kuis</h1>
          <p className="hero-subtitle">
            Saat ini tersedia <strong>{questions.length} soal</strong> aktif di dalam{' '}
            <strong>{quizzes.length} kuis game</strong> untuk digunakan di kelas.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary-blue"
              onClick={() => onNavigate('dashboard')}
            >
              Buka Dashboard Bank Soal
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn-pink"
              onClick={() => onNavigate('tambah-soal')}
            >
              Tambah Soal Baru
            </button>
          </div>
        </div>
      </div>

      <div className="stats-row">
        {quizzes.map((tpl) => {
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
export function KelasPage({ onNavigate, onNotify }) {
  const [classes, setClasses] = useState(() => CLASS_ROSTER.slice(0, 3))
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id)
  const [students, setStudents] = useState(() =>
    INITIAL_STUDENTS.map((student) => ({ ...student, classId: classes[0]?.id })),
  )
  const [editor, setEditor] = useState(null)
  const [formValues, setFormValues] = useState({ nama: '', nis: '', classId: '', tim: '' })
  const [formError, setFormError] = useState('')
  const selectedClass = classes.find((kelas) => kelas.id === selectedClassId)
  const classStudents = students.filter((student) => student.classId === selectedClassId)
  const getStudentCount = (classId) =>
    students.filter((student) => student.classId === classId).length

  const openClassForm = (mode) => {
    const kelas = mode === 'edit' ? selectedClass : null
    setFormValues({ nama: kelas?.nama || '', nis: '', classId: selectedClassId || '', tim: '' })
    setFormError('')
    setEditor({ type: 'class', mode, id: kelas?.id })
  }

  const openStudentForm = (mode, student = null) => {
    const classId = student?.classId || selectedClassId || classes[0]?.id || ''
    setFormValues({
      nama: student?.nama || '',
      nis: student?.nis || '',
      classId,
      tim: student?.tim || TEAM_NAMES[getStudentCount(classId) % TEAM_NAMES.length],
    })
    setFormError('')
    setEditor({ type: 'student', mode, id: student?.id })
  }

  const updateFormField = (event) => {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  const saveClass = (event) => {
    event.preventDefault()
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

    if (editor.mode === 'edit') {
      setClasses((current) =>
        current.map((kelas) => (kelas.id === editor.id ? { ...kelas, nama } : kelas)),
      )
      onNotify('Nama kelas berhasil diperbarui.')
    } else {
      const kelas = {
        id: `kelas-${Date.now()}`,
        nama,
        kode: `KLS-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        wali: 'Guru Matematika',
      }
      setClasses((current) => [...current, kelas])
      setSelectedClassId(kelas.id)
      onNotify(`Kelas ${nama} berhasil ditambahkan.`)
    }
    setEditor(null)
  }

  const saveStudent = (event) => {
    event.preventDefault()
    const nama = formValues.nama.trim()
    const nis = formValues.nis.trim()
    if (!nama || !nis || !formValues.classId || !formValues.tim) {
      setFormError('Nama, NIS, kelas, dan tim default wajib diisi.')
      return
    }

    const duplicateNis = students.some(
      (student) => student.id !== editor.id && student.nis === nis,
    )
    if (duplicateNis) {
      setFormError('NIS tersebut sudah terdaftar.')
      return
    }

    const oldStudent = students.find((student) => student.id === editor.id)
    const targetClass = classes.find((kelas) => kelas.id === formValues.classId)
    const student = {
      id: editor.id || `siswa-${Date.now()}`,
      classId: formValues.classId,
      nama,
      nis,
      tim: formValues.tim,
      akun: oldStudent?.akun || 'Belum login',
    }

    setStudents((current) =>
      editor.mode === 'edit'
        ? current.map((item) => (item.id === editor.id ? student : item))
        : [...current, student],
    )
    setSelectedClassId(formValues.classId)
    onNotify(
      editor.mode === 'edit'
        ? 'Data siswa berhasil diperbarui.'
        : `${nama} berhasil ditambahkan ke ${targetClass?.nama || 'kelas'}.`,
    )
    setEditor(null)
  }

  const confirmDeleteStudent = () => {
    const student = students.find((item) => item.id === editor.id)
    if (!student) {
      setEditor(null)
      return
    }
    setStudents((current) => current.filter((item) => item.id !== student.id))
    onNotify(`${student.nama} berhasil dihapus.`)
    setEditor(null)
  }

  const shuffleTeams = () => {
    if (!classStudents.length) {
      onNotify('Belum ada siswa untuk dibagi ke tim.')
      return
    }
    const shuffledTeams = [...classStudents].map(
      () => TEAM_NAMES[Math.floor(Math.random() * TEAM_NAMES.length)],
    )
    setStudents((current) =>
      current.map((student) => {
        if (student.classId !== selectedClassId) return student
        const index = classStudents.findIndex((item) => item.id === student.id)
        return { ...student, tim: shuffledTeams[index] }
      }),
    )
    onNotify('Siswa berhasil dibagi ke tim secara acak.')
  }

  const importCsv = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !selectedClass) return

    let lines
    try {
      lines = (await file.text()).split(/\r?\n/).filter((line) => line.trim())
    } catch {
      onNotify('File CSV tidak dapat dibaca.')
      return
    }
    const imported = lines.slice(1)
      .map((line, index) => {
        const [nama, nis] = line.split(',').map((value) => value.trim())
        return { nama, nis, index }
      })
      .filter((student) => student.nama && student.nis)

    if (!imported.length) {
      onNotify('CSV kosong atau formatnya tidak valid. Gunakan kolom Nama,NIS.')
      return
    }

    setStudents((current) => [
      ...current,
      ...imported.map((student) => ({
        id: `csv-${Date.now()}-${student.index}`,
        classId: selectedClassId,
        nama: student.nama,
        nis: student.nis,
        tim: TEAM_NAMES[(classStudents.length + student.index) % TEAM_NAMES.length],
        akun: 'Belum login',
      })),
    ])
    onNotify(`${imported.length} siswa berhasil diimpor.`)
  }

  if (editor) {
    const isClassForm = editor.type === 'class'
    const isStudentForm = editor.type === 'student'
    const isDeletePage = editor.type === 'delete-student'
    const title = isClassForm
      ? `${editor.mode === 'edit' ? 'Edit' : 'Tambah'} kelas`
      : isDeletePage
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
                ? 'Atur informasi kelas untuk daftar kelas Anda.'
                : isDeletePage
                  ? 'Periksa kembali siswa yang akan dihapus dari daftar kelas.'
                  : 'Lengkapi informasi siswa dan tentukan kelasnya.'}
            </span>
          </div>
        </div>

        {isClassForm && (
          <form className="form-card kelas-editor-card" onSubmit={saveClass} noValidate>
            <h2 className="form-card-title"><Users size={17} /> Informasi kelas</h2>
            <div className="field-group">
              <label className="field-label" htmlFor="class-name">Nama kelas</label>
              <input
                id="class-name"
                name="nama"
                className="field-input"
                placeholder="Contoh: XI IPA 2"
                value={formValues.nama}
                onChange={updateFormField}
                autoFocus
              />
            </div>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)}>Batal</button>
              <button type="submit" className="btn-primary-blue">
                {editor.mode === 'edit' ? 'Simpan perubahan' : 'Tambah kelas'}
              </button>
            </div>
          </form>
        )}

        {isStudentForm && (
          <form className="form-card kelas-editor-card" onSubmit={saveStudent} noValidate>
            <h2 className="form-card-title"><Users size={17} /> Informasi siswa</h2>
            <div className="kelas-editor-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="student-name">Nama siswa</label>
                <input
                  id="student-name"
                  name="nama"
                  className="field-input"
                  placeholder="Masukkan nama lengkap"
                  value={formValues.nama}
                  onChange={updateFormField}
                  autoFocus
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-nis">NIS</label>
                <input
                  id="student-nis"
                  name="nis"
                  className="field-input"
                  placeholder="Masukkan NIS"
                  value={formValues.nis}
                  onChange={updateFormField}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-class">Kelas</label>
                <select
                  id="student-class"
                  name="classId"
                  className="field-select"
                  value={formValues.classId}
                  onChange={updateFormField}
                >
                  <option value="">Pilih kelas</option>
                  {classes.map((kelas) => (
                    <option key={kelas.id} value={kelas.id}>{kelas.nama}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="student-team">Tim default</label>
                <select
                  id="student-team"
                  name="tim"
                  className="field-select"
                  value={formValues.tim}
                  onChange={updateFormField}
                >
                  <option value="">Pilih tim</option>
                  {TEAM_NAMES.map((team) => (
                    <option key={team} value={team}>{team}</option>
                  ))}
                </select>
              </div>
            </div>
            {formError && <p className="kelas-form-error" role="alert">{formError}</p>}
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)}>Batal</button>
              <button type="submit" className="btn-primary-blue">
                {editor.mode === 'edit' ? 'Simpan perubahan' : 'Tambah siswa'}
              </button>
            </div>
          </form>
        )}

        {isDeletePage && (
          <div className="form-card kelas-editor-card">
            <h2 className="form-card-title"><Trash2 size={17} /> Konfirmasi penghapusan</h2>
            <p className="kelas-delete-copy">
              Hapus <strong>{editor.studentName}</strong> dari kelas ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="kelas-editor-actions">
              <button type="button" className="btn-outline" onClick={() => setEditor(null)}>Batal</button>
              <button type="button" className="kelas-confirm-delete" onClick={confirmDeleteStudent}>
                Hapus siswa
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

      <div className="kelas-layout">
        <section className="kelas-list" aria-labelledby="kelas-saya-title">
          <div className="kelas-list-heading">
            <h2 id="kelas-saya-title">Kelas saya</h2>
            <button type="button" className="kelas-add-button" onClick={() => openClassForm('add')}>
              <Plus size={13} /> Kelas
            </button>
          </div>
          <div className="kelas-cards">
            {classes.map((kelas) => (
              <button
                type="button"
                key={kelas.id}
                className={`kelas-card ${selectedClassId === kelas.id ? 'selected' : ''}`}
                onClick={() => setSelectedClassId(kelas.id)}
                aria-pressed={selectedClassId === kelas.id}
              >
                <span className="kelas-card-top">
                  <strong>{kelas.nama}</strong>
                  <small>{getStudentCount(kelas.id)} siswa</small>
                </span>
                <span className="kelas-code">Kode bergabung: <strong>{kelas.kode}</strong></span>
              </button>
            ))}
          </div>
        </section>

        <section className="siswa-panel" aria-label="Daftar siswa">
          {selectedClass ? (
            <>
              <div className="siswa-panel-heading">
                <div>
                  <h2>{selectedClass.nama}</h2>
                  <p>Matematika · {classStudents.length} siswa · kode bergabung {selectedClass.kode}</p>
                </div>
              </div>
              <div className="siswa-actions">
                <button type="button" className="btn-outline" onClick={() => openClassForm('edit')}>Edit kelas</button>
                <label className="btn-outline siswa-import">
                  <Upload size={13} /> Impor CSV
                  <input type="file" accept=".csv,text/csv" onChange={importCsv} />
                </label>
                <button type="button" className="btn-outline" onClick={shuffleTeams}>
                  <Shuffle size={13} /> Bagi tim acak
                </button>
                <button type="button" className="btn-primary-blue" onClick={() => openStudentForm('add')}>
                  <Plus size={13} /> Tambah siswa
                </button>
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
                    {classStudents.length ? classStudents.map((student, index) => (
                      <tr key={student.id}>
                        <td>{index + 1}</td>
                        <td className="siswa-name">{student.nama}</td>
                        <td>{student.nis}</td>
                        <td><span className={`team-badge team-${student.tim.toLowerCase()}`}>{student.tim}</span></td>
                        <td className={student.akun === 'Aktif' ? 'account-active' : 'account-pending'}>{student.akun}</td>
                        <td>
                          <div className="siswa-row-actions">
                            <button type="button" className="student-edit-button" onClick={() => openStudentForm('edit', student)} aria-label={`Edit ${student.nama}`}>
                              <Pencil size={13} />
                            </button>
                            <button type="button" className="student-delete-button" onClick={() => {
                              setEditor({ type: 'delete-student', id: student.id, studentName: student.nama })
                            }} aria-label={`Hapus ${student.nama}`}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td className="siswa-empty" colSpan="6">Belum ada data siswa di kelas ini.</td>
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
