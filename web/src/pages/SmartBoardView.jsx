import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Maximize2, Minimize2, Trophy, WifiOff, Users } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import {
  ambilDaftarSesiRaw,
  loginGuru,
  logoutGuru,
  sudahLogin,
} from '../services/api.js'
import { namaTim, warnaTim } from '../utils/format.js'
import { useSesiArena } from '../hooks/useSesiArena.js'
import KepalaArena from '../components/arena/KepalaArena.jsx'
import PanelSoal from '../components/arena/PanelSoal.jsx'
import PapanSawah from '../components/arena/PapanSawah.jsx'
import KartuSesiArena from '../components/arena/KartuSesiArena.jsx'
import '../components/arena/arena.css'

// Layar 1: Login SmartBoard
function ArenaLoginScreen({ onBerhasil }) {
  const [email, setEmail] = useState('guru@dolan.test')
  const [kataSandi, setKataSandi] = useState('password123')
  const [error, setError] = useState('')
  const [memproses, setMemproses] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setMemproses(true)
    try {
      await loginGuru(email.trim(), kataSandi)
      onBerhasil()
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa email, kata sandi, dan server API.')
    } finally {
      setMemproses(false)
    }
  }

  return (
    <div className="v2a-login-wrap">
      <div className="v2a-login-box">
        <h1>Masuk ke smartboard</h1>
        <p className="v2a-login-sub">Gunakan akun guru. Pairing QR menyusul.</p>

        <form className="v2a-kartu" onSubmit={submit}>
          {error && (
            <div role="alert" className="v2a-pesan error">
              {error}
            </div>
          )}
          <div className="v2a-field">
            <label htmlFor="sb-email">Email</label>
            <input
              id="sb-email"
              className="v2a-input"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="v2a-field">
            <label htmlFor="sb-sandi">Kata sandi</label>
            <input
              id="sb-sandi"
              className="v2a-input"
              type="password"
              required
              autoComplete="current-password"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="v2a-tombol primer besar"
            style={{ width: '100%' }}
            disabled={memproses}
          >
            {memproses ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Layar 2: Beranda SmartBoard / Pilih Sesi
function ArenaBerandaScreen({ onBukaSesi }) {
  const [sesiList, setSesiList] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

  const muat = useCallback(async () => {
    setMemuat(true)
    setError('')
    try {
      const [berlangsung, terjadwal] = await Promise.all([
        ambilDaftarSesiRaw('berlangsung', 'false'),
        ambilDaftarSesiRaw('terjadwal', 'false'),
      ])
      setSesiList([...(berlangsung || []), ...(terjadwal || [])])
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar sesi.')
    } finally {
      setMemuat(false)
    }
  }, [])

  useEffect(() => {
    muat()
  }, [muat])

  return (
    <>
      <h1 className="v2a-beranda-title">Pilih sesi</h1>
      <p className="v2a-redup v2a-beranda-sub">
        Sesi terjadwal akan membuka ruang tunggu (lobby) terlebih dahulu.
      </p>

      {error && (
        <div role="alert" className="v2a-pesan error">
          {error}
        </div>
      )}
      {memuat && <div className="v2a-memuat">Memuat sesi…</div>}
      {!memuat && sesiList?.length === 0 && (
        <div className="v2a-kosong">
          Belum ada sesi terjadwal atau berlangsung. Buat sesi dari menu Sesi game di dashboard guru.
        </div>
      )}

      {!memuat && sesiList?.length > 0 && (
        <div className="v2a-grid-sesi">
          {sesiList.map((s) => (
            <KartuSesiArena key={s.id} sesi={s} onBuka={onBukaSesi} sedangMemproses={false} />
          ))}
        </div>
      )}
    </>
  )
}

// Komponen Podium Akhir (Juara 1–3 + Daftar Lengkap)
function ArenaPodiumScreen({ sesi, peserta = [], petak = [], onKembaliBeranda }) {
  const sorted = [...peserta].sort((a, b) => Number(b.poin || 0) - Number(a.poin || 0))
  const top3 = sorted.slice(0, 3)

  const isSawah = sesi?.template === 'rebut_sawah'
  const skorTim = { A: 0, B: 0, C: 0, D: 0 }
  if (isSawah) {
    petak.forEach((p) => {
      if (p.timPemilik && skorTim[p.timPemilik] !== undefined) {
        skorTim[p.timPemilik] += Number(p.nilai) || 0
      }
    })
  }
  const timJuara = isSawah
    ? ['A', 'B', 'C', 'D'].sort((a, b) => skorTim[b] - skorTim[a])
    : []

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', padding: '16px 0' }}>
      <div className="v2a-kartu" style={{ textAlign: 'center', marginBottom: 18 }}>
        <Trophy size={40} color="#f59e0b" style={{ marginBottom: 8 }} />
        <h1 className="v2a-beranda-title" style={{ marginBottom: 4 }}>Hasil Akhir: {sesi?.nama}</h1>
        <p className="v2a-redup" style={{ marginBottom: 20 }}>
          Sesi telah selesai · Kode room {sesi?.kodeRoom}
        </p>

        {isSawah && timJuara.length > 0 && (
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 10 }}>Klasemen Tim Rebut Sawah</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              {timJuara.map((kode, idx) => (
                <div
                  key={kode}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 12,
                    border: `2px solid ${warnaTim[kode]}`,
                    background: idx === 0 ? warnaTim[kode] : '#fff',
                    color: idx === 0 ? '#fff' : '#1f2937',
                    fontWeight: 800,
                  }}
                >
                  #{idx + 1} {namaTim[kode]} · {skorTim[kode]} poin
                </div>
              ))}
            </div>
          </div>
        )}

        {top3.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
            {top3.map((p, idx) => (
              <div
                key={p.siswaId}
                style={{
                  padding: '18px 14px',
                  borderRadius: 14,
                  background: idx === 0 ? '#fef3c7' : idx === 1 ? '#f1f5f9' : '#ffedd5',
                  border: idx === 0 ? '2px solid #f59e0b' : '1.5px solid #cbd5e1',
                }}
              >
                <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>Juara {idx + 1}</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 4 }}>{p.nama}</div>
                <div className="v2a-redup" style={{ fontSize: '0.88rem' }}>
                  {namaTim[p.tim] || p.tim || '—'}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, marginTop: 6, color: '#3730a3' }}>
                  {Number(p.poin || 0)} poin
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="v2a-redup" style={{ marginBottom: 20 }}>Belum ada peserta yang tercatat pada sesi ini.</p>
        )}

        {sorted.length > 3 && (
          <div style={{ textAlign: 'left', marginBottom: 20 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Peringkat Lengkap</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sorted.map((p, idx) => (
                <div
                  key={p.siswaId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: '#f8fafc',
                    fontWeight: 600,
                  }}
                >
                  <span>#{idx + 1} {p.nama}</span>
                  <span>{Number(p.poin || 0)} poin</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button type="button" className="v2a-tombol primer besar" onClick={onKembaliBeranda}>
          ← Kembali ke pilih sesi
        </button>
      </div>
    </div>
  )
}

// Layar 3A & 3B: Lobby -> Arena Speed Clash / Rebut Sawah -> Podium
function ArenaMainScreen({ kodeRoom, modeSawah, onKembaliBeranda, onSessionStatusChanged }) {
  const {
    data,
    memuat,
    error,
    isOnline,
    koneksiBermasalah,
    muatUlang,
    simpanProgres,
    ubahStatus,
    klaimPetak,
  } = useSesiArena(kodeRoom, modeSawah)
  const [tampilLeaderboard, setTampilLeaderboard] = useState(false)

  const handleUbahStatus = async (status) => {
    await ubahStatus(status)
    onSessionStatusChanged?.()
  }

  if (memuat && !data) return <div className="v2a-memuat">Memuat arena…</div>
  if (error && !data) {
    return (
      <div>
        <div role="alert" className="v2a-pesan error">
          {error}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="v2a-tombol primer" onClick={muatUlang}>
            Coba lagi
          </button>
          <button type="button" className="v2a-tombol" onClick={onKembaliBeranda}>
            ← Kembali ke pilih sesi
          </button>
        </div>
      </div>
    )
  }

  const peserta = Array.isArray(data?.peserta) ? data.peserta : []
  const tampilSawah = modeSawah || data.sesi.template === 'rebut_sawah'
  const isLobby = ['draf', 'terjadwal'].includes(data.sesi.status)
  const isSelesai = data.sesi.status === 'selesai'

  return (
    <>
      {(!isOnline || koneksiBermasalah) && (
        <div
          role="status"
          className="v2a-pesan error"
          style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
        >
          <WifiOff size={18} />
          <span>Koneksi terputus sementara. Mencoba menyambung kembali otomatis…</span>
        </div>
      )}

      {isSelesai ? (
        <ArenaPodiumScreen
          sesi={data.sesi}
          peserta={peserta}
          petak={data.petak}
          onKembaliBeranda={onKembaliBeranda}
        />
      ) : (
        <>
          <KepalaArena
            sesi={data.sesi}
            jumlahPeserta={peserta.length}
            onUbahStatus={handleUbahStatus}
            onKembali={onKembaliBeranda}
          />

          {isLobby ? (
            <div
              className="v2a-kartu"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 24,
                alignItems: 'center',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    display: 'inline-block',
                    padding: 16,
                    background: '#fff',
                    borderRadius: 16,
                    border: '2px solid #e2e8f0',
                  }}
                >
                  <QRCodeSVG
                    value={String(data.sesi.kodeRoom || '')}
                    size={200}
                    level="H"
                    title={`QR Kode room ${data.sesi.kodeRoom}`}
                  />
                </div>
                <p className="v2a-redup" style={{ marginTop: 10 }}>
                  Pindai QR atau masukkan kode room <strong>{data.sesi.kodeRoom}</strong> di HP siswa.
                </p>
              </div>

              <div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 0 }}>
                  <Users size={22} /> Ruang Tunggu ({peserta.length} peserta)
                </h2>
                {peserta.length === 0 ? (
                  <p className="v2a-redup">
                    Menunggu siswa bergabung… Daftar akan diperbarui otomatis.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {peserta.map((p) => (
                      <span
                        key={p.siswaId}
                        style={{
                          padding: '8px 14px',
                          borderRadius: 999,
                          background: '#eef2ff',
                          color: '#312e81',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                        }}
                      >
                        {p.nama}
                        {p.tim && (
                          <small style={{ marginLeft: 6, opacity: 0.75 }}>
                            ({namaTim[p.tim] || p.tim})
                          </small>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
                <button
                  type="button"
                  className="v2a-tombol kecil"
                  onClick={() => setTampilLeaderboard((v) => !v)}
                >
                  <Trophy size={15} />
                  {tampilLeaderboard ? 'Sembunyikan Papan Skor' : `Papan Skor (${peserta.length})`}
                </button>
              </div>

              {tampilLeaderboard && (
                <div className="v2a-kartu" style={{ marginBottom: 14 }}>
                  <h3 style={{ marginTop: 0, marginBottom: 10 }}>Papan Skor Sementara</h3>
                  {peserta.length === 0 ? (
                    <p className="v2a-redup" style={{ margin: 0 }}>Belum ada peserta yang menjawab.</p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                      {[...peserta]
                        .sort((a, b) => Number(b.poin || 0) - Number(a.poin || 0))
                        .slice(0, 8)
                        .map((p, idx) => (
                          <div
                            key={p.siswaId}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              padding: '8px 12px',
                              borderRadius: 10,
                              background: '#f8fafc',
                              fontWeight: 700,
                            }}
                          >
                            <span>#{idx + 1} {p.nama}</span>
                            <span style={{ color: '#3730a3' }}>{Number(p.poin || 0)}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              <div className={`v2a-panggung ${tampilSawah ? 'dengan-papan' : ''}`}>
                {tampilSawah && (
                  <PapanSawah
                    petak={data.petak}
                    peserta={peserta}
                    onKlaimPetak={klaimPetak}
                  />
                )}
                <PanelSoal
                  sesiId={data.sesi.id}
                  sesiStatus={data.sesi.status}
                  jumlahPeserta={peserta.length}
                  soal={data.soal}
                  progres={data.progres}
                  onUbahProgres={simpanProgres}
                  durasiSesi={data.sesi.durasiDetik}
                />
              </div>
            </>
          )}
        </>
      )}
    </>
  )
}

export default function SmartBoardView({
  initialScreen = 'beranda',
  kodeRoom = '',
  onNavigateArena,
  onExitToTeacher,
  onSessionStatusChanged,
  onLoginSuccess,
  onLogoutSuccess,
}) {
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement))
  const loggedIn = sudahLogin()

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // abaikan bila browser memblokir fullscreen
    }
  }

  const keluar = () => {
    logoutGuru()
    onLogoutSuccess?.()
    onNavigateArena('login', '')
  }

  const activeScreen = !loggedIn
    ? 'login'
    : initialScreen === 'host' || initialScreen === 'login'
      ? 'beranda'
      : initialScreen

  useEffect(() => {
    if (loggedIn && initialScreen === 'login') {
      onNavigateArena('beranda', '')
    }
  }, [loggedIn, initialScreen, onNavigateArena])

  return (
    <div className="v2a-arena">
      <header className="v2a-atas">
        {loggedIn && (
          <button type="button" className="v2a-tombol kecil bahaya" onClick={keluar}>
            Keluar
          </button>
        )}

        <button
          type="button"
          className="v2a-logo"
          onClick={() => onNavigateArena(loggedIn ? 'beranda' : 'login', '')}
        >
          <span className="v2a-logo-mark">D</span>
          <span>DOLAN · Arena</span>
        </button>

        <span className="v2a-spasi" />

        <button
          type="button"
          className="v2a-tombol kecil"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh SmartBoard'}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          <span>{isFullscreen ? 'Keluar penuh' : 'Layar penuh'}</span>
        </button>

        <button type="button" className="v2a-tombol kecil" onClick={onExitToTeacher}>
          <ArrowLeft size={15} />
          <span>Dashboard</span>
        </button>
      </header>

      <main className="v2a-isi">
        {activeScreen === 'login' && (
          <ArenaLoginScreen
            onBerhasil={() => {
              onLoginSuccess?.()
              onNavigateArena('beranda', '')
            }}
          />
        )}

        {activeScreen === 'beranda' && (
          <ArenaBerandaScreen
            onBukaSesi={(sesi) => {
              const target = sesi.template === 'rebut_sawah' ? 'sawah' : 'speed'
              onNavigateArena(target, sesi.kodeRoom)
            }}
          />
        )}

        {(activeScreen === 'speed' || activeScreen === 'sawah') && (
          <ArenaMainScreen
            key={`${activeScreen}-${kodeRoom}`}
            kodeRoom={kodeRoom}
            modeSawah={activeScreen === 'sawah'}
            onKembaliBeranda={() => onNavigateArena('beranda', '')}
            onSessionStatusChanged={onSessionStatusChanged}
          />
        )}
      </main>
    </div>
  )
}
