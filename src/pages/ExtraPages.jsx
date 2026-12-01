import React, { useState } from 'react'
import {
  Users,
  Trophy,
  BarChart3,
  Settings,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { CLASS_ROSTER, STUDENT_LEADERBOARD, GAME_TEMPLATES } from '../data/questionsData'

export function BerandaPage({ questions, onNavigate }) {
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
            <strong>{GAME_TEMPLATES.length} kuis game</strong> (masing-masing 10+ soal).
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
        {GAME_TEMPLATES.map((tpl) => {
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

export function KelasPage({ onNavigate }) {
  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Kelas & siswa</h1>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Daftar kelas aktif yang terhubung ke sesi SmartBoard.
          </span>
        </div>
        <button
          type="button"
          className="btn-primary-blue"
          onClick={() => onNavigate('buat-sesi')}
        >
          Buat sesi untuk kelas
          <ArrowRight size={15} />
        </button>
      </div>

      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginBottom: 20 }}>
        {CLASS_ROSTER.map((cls) => (
          <div key={cls.id} className="form-card" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="stat-icon blue">
                  <Users size={19} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{cls.nama}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Wali: {cls.wali}</div>
                </div>
              </div>
              <span className="pill pill-pink">{cls.siswa} siswa</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, color: 'var(--deep-blue-800)' }}>
              <span>Rata-rata skor: {cls.avgSkor}</span>
              <span>{cls.sesiSelesai} sesi selesai</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function LaporanPage() {
  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Laporan hasil kuis</h1>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Rekap skor tertinggi siswa dari sesi kuis 10+ soal terakhir.
          </span>
        </div>
        <span className="pill pill-blue">
          <BarChart3 size={13} />
          Semester Ganjil 2026
        </span>
      </div>

      <div className="form-card">
        <h2 className="form-card-title">
          <Trophy size={17} color="var(--pink-500)" />
          Peringkat Siswa Terbaik
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {STUDENT_LEADERBOARD.map((st) => (
            <div
              key={st.rank}
              className="notif-item"
              style={{ justifyContent: 'space-between', padding: '12px 16px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`pill ${st.rank === 1 ? 'pill-pink' : 'pill-dark'}`}>
                  #{st.rank}
                </span>
                <div>
                  <div className="notif-title">{st.nama}</div>
                  <div className="notif-sub">Kelas {st.kelas}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color: 'var(--deep-blue-900)' }}>{st.skor} pts</div>
                <div style={{ fontSize: 11.5, color: 'var(--pink-600)', fontWeight: 700 }}>
                  Akurasi {st.akurasi}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PengaturanPage({ onResetBank, onNotify }) {
  const [schoolName, setSchoolName] = useState('SMA Negeri 1 Nusantara')
  const [smartboardId, setSmartboardId] = useState('SB-10IPA1-MAIN')

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Pengaturan</h1>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Konfigurasi profil guru, koneksi SmartBoard, dan data bank soal lokal.
          </span>
        </div>
      </div>

      <div className="form-card">
        <h2 className="form-card-title">
          <Settings size={17} color="var(--deep-blue-800)" />
          Preferensi Arena
        </h2>
        <div className="form-grid-3" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="field-group">
            <label className="field-label">Nama Sekolah</label>
            <input
              type="text"
              className="field-input"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label">ID Perangkat SmartBoard</label>
            <input
              type="text"
              className="field-input"
              value={smartboardId}
              onChange={(e) => setSmartboardId(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-primary-blue"
            onClick={() => onNotify('Pengaturan berhasil disimpan.')}
          >
            Simpan Pengaturan
          </button>
          <button type="button" className="btn-soft-pink" onClick={onResetBank}>
            <RotateCcw size={14} />
            Reset Bank Soal ke Awal (34 Soal)
          </button>
        </div>
      </div>
    </div>
  )
}
