import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Maximize2, Minimize2 } from 'lucide-react'
import {
  ambilDaftarSesiRaw,
  loginGuru,
  logoutGuru,
  sudahLogin,
  ubahStatusSesiRaw,
} from '../services/api.js'
import { useSesiArena } from '../hooks/useSesiArena.js'
import KepalaArena from '../components/arena/KepalaArena.jsx'
import PanelSoal from '../components/arena/PanelSoal.jsx'
import PapanSawah from '../components/arena/PapanSawah.jsx'
import KartuSesiArena from '../components/arena/KartuSesiArena.jsx'
import '../components/arena/arena.css'

// Layar 1: Login SmartBoard (identik v2, latar terang v1)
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

// Layar 2: Beranda SmartBoard / Pilih Sesi (identik v2)
function ArenaBerandaScreen({ onBukaSesi }) {
  const [sesiList, setSesiList] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)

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

  async function buka(sesi) {
    setError('')
    try {
      if (sesi.status !== 'berlangsung') {
        setSibuk(true)
        await ubahStatusSesiRaw(sesi.id, 'berlangsung')
      }
      onBukaSesi(sesi)
    } catch (err) {
      setError(err.message)
      setSibuk(false)
    }
  }

  return (
    <>
      <h1 className="v2a-beranda-title">Pilih sesi</h1>
      <p className="v2a-redup v2a-beranda-sub">Sesi yang sedang berlangsung dan terjadwal.</p>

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
            <KartuSesiArena key={s.id} sesi={s} onBuka={buka} sedangMemproses={sibuk} />
          ))}
        </div>
      )}
    </>
  )
}

// Layar 3A & 3B: Speed Clash & Rebut Sawah (identik v2)
function ArenaMainScreen({ kodeRoom, modeSawah, onKembaliBeranda, onSessionStatusChanged }) {
  const { data, memuat, error, simpanProgres, ubahStatus } = useSesiArena(kodeRoom, modeSawah)

  const handleUbahStatus = async (status) => {
    await ubahStatus(status)
    onSessionStatusChanged?.()
  }

  if (memuat && !data) return <div className="v2a-memuat">Memuat arena…</div>
  if (error) {
    return (
      <div>
        <div role="alert" className="v2a-pesan error">
          {error}
        </div>
        <button type="button" className="v2a-tombol" onClick={onKembaliBeranda}>
          ← Kembali ke pilih sesi
        </button>
      </div>
    )
  }

  const tampilSawah = modeSawah || data.sesi.template === 'rebut_sawah'

  return (
    <>
      <KepalaArena
        sesi={data.sesi}
        onUbahStatus={handleUbahStatus}
        onSelesai={onKembaliBeranda}
        onKembali={onKembaliBeranda}
      />
      <div className={`v2a-panggung ${tampilSawah ? 'dengan-papan' : ''}`}>
        {tampilSawah && <PapanSawah petak={data.petak} />}
        <PanelSoal
          soal={data.soal}
          progres={data.progres}
          onUbahProgres={simpanProgres}
          durasiSesi={data.sesi.durasiDetik}
        />
      </div>
    </>
  )
}

export default function SmartBoardView({
  initialScreen = 'beranda',
  kodeRoom = '',
  onNavigateArena,
  onExitToTeacher,
  onSessionStatusChanged,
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

  // Jika belum login, selalu tampilkan layar login smartboard seperti v2
  const activeScreen = !loggedIn ? 'login' : initialScreen === 'host' ? 'beranda' : initialScreen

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
          <ArenaLoginScreen onBerhasil={() => onNavigateArena('beranda', '')} />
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
