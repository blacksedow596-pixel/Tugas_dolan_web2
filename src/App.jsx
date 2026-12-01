import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

const connectionCode = 'K7Q-29D'
const connectionUrl = `https://asalinkarena.id/connect?code=${connectionCode}`

function BrandHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label="ASALink Arena beranda">
        <span className="brand-mark">A</span>
        <span>ASALink Arena</span>
      </a>
      <div className="classroom">Smartboard <span aria-hidden="true">·</span> [Nama Ruang Kelas]</div>
    </header>
  )
}

function ConnectionPanel() {
  return (
    <section className="connection-card" aria-labelledby="connection-title">
      <div className="qr-frame">
        <QRCodeSVG
          value={connectionUrl}
          size={188}
          level="H"
          bgColor="#ffffff"
          fgColor="#17213b"
          title="QR Code untuk menghubungkan perangkat"
        />
      </div>
      <div className="connection-copy">
        <span className="recommended"><span className="sparkle" aria-hidden="true">✦</span> Disarankan</span>
        <h2 id="connection-title">Pindai dari HP atau laptop</h2>
        <p>
          Buka dashboard guru, pilih <strong>Hubungkan smartboard</strong>, lalu pindai kode ini.
          Kamu juga bisa memasukkan kode koneksi secara manual.
        </p>
        <div className="manual-code">
          <span>Atau masukkan kode</span>
          <strong>{connectionCode}</strong>
        </div>
      </div>
    </section>
  )
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7" />
      <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.2 0 8.5 4.7 9.5 6.3a1.2 1.2 0 010 1.4 15 15 0 01-3 3.3M6.2 6.3a15.4 15.4 0 00-3.7 5 1.2 1.2 0 000 1.4C3.5 14.3 6.8 19 12 19c.9 0 1.7-.1 2.5-.4" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [autoLogout, setAutoLogout] = useState(true)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan alamat email yang valid.'
    }
    if (!password) {
      nextErrors.password = 'Kata sandi wajib diisi.'
    }

    setErrors(nextErrors)
    setMessage(Object.keys(nextErrors).length ? '' : 'Validasi berhasil. Fitur autentikasi belum dihubungkan.')
  }

  return (
    <section className="login-card" aria-labelledby="login-title">
      <h2 id="login-title">Masuk dengan akun</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@sekolah.sch.id"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setErrors((current) => ({ ...current, email: '' }))
              setMessage('')
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="password">Kata sandi</label>
          <div className="password-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setErrors((current) => ({ ...current, password: '' }))
                setMessage('')
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              aria-pressed={showPassword}
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>
          {errors.password && <span className="field-error" id="password-error">{errors.password}</span>}
        </div>

        <label className="auto-logout">
          <input
            type="checkbox"
            checked={autoLogout}
            onChange={(event) => setAutoLogout(event.target.checked)}
          />
          <span>Keluar otomatis setelah 30 menit tidak aktif</span>
        </label>

        {message && <p className="form-message" role="status">{message}</p>}
        <button className="submit-button" type="submit">Masuk</button>
      </form>
    </section>
  )
}

function App() {
  return (
    <main className="page-shell">
      <BrandHeader />
      <div className="page-content">
        <h1>Masuk sebagai guru</h1>
        <div className="login-layout">
          <ConnectionPanel />
          <LoginForm />
        </div>
      </div>
    </main>
  )
}

export default App
