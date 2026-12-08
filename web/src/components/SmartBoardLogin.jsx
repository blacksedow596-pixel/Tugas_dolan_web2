import React, { useState } from 'react'
import { Eye, EyeOff, RefreshCw } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import './SmartBoardLogin.css'

export default function SmartBoardLogin({ pairCode, codeTimer, onLogin, onRefreshCode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [autoLogout, setAutoLogout] = useState(true)
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan alamat email yang valid.'
    }
    if (!password) {
      nextErrors.password = 'Kata sandi wajib diisi.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onLogin(email.trim())
  }

  return (
    <section className="sb-login-page">
      <div className="sb-login-heading">
        <h1>Masuk sebagai guru</h1>
        <p>Hubungkan SmartBoard kelas atau masuk dengan akun guru.</p>
      </div>

      <div className="sb-login-layout">
        <section className="sb-login-connection" aria-labelledby="sb-connection-title">
          <div className="sb-login-qr">
            <QRCodeSVG
              value={pairCode}
              size={188}
              level="H"
              bgColor="#ffffff"
              fgColor="#17213b"
              title={`Kode koneksi SmartBoard ${pairCode}`}
            />
          </div>
          <div className="sb-login-copy">
            <span className="sb-login-eyebrow">Koneksi SmartBoard</span>
            <h2 id="sb-connection-title">Pindai kode atau masukkan secara manual</h2>
            <p>
              Kode yang sama ditampilkan sebagai QR dan teks agar mudah dipindai atau
              dimasukkan dari perangkat lain.
            </p>
            <div className="sb-login-code-label">Kode koneksi</div>
            <div className="sb-login-code-row">
              <strong className="sb-login-code">{pairCode}</strong>
              <button
                type="button"
                className="sb-login-refresh"
                onClick={onRefreshCode}
                aria-label="Perbarui kode koneksi"
                title="Perbarui kode"
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <div className="sb-login-countdown">Kode diperbarui dalam {codeTimer} detik.</div>
          </div>
        </section>

        <section className="sb-login-form-card" aria-labelledby="sb-login-title">
          <h2 id="sb-login-title">Masuk dengan akun</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="sb-login-field">
              <label htmlFor="sb-login-email">Email</label>
              <input
                id="sb-login-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="nama@sekolah.sch.id"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setErrors((current) => ({ ...current, email: '' }))
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'sb-login-email-error' : undefined}
              />
              {errors.email && (
                <span className="sb-login-error" id="sb-login-email-error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="sb-login-field">
              <label htmlFor="sb-login-password">Kata sandi</label>
              <div className="sb-login-password">
                <input
                  id="sb-login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setErrors((current) => ({ ...current, password: '' }))
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'sb-login-password-error' : undefined}
                />
                <button
                  type="button"
                  className="sb-login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="sb-login-error" id="sb-login-password-error">
                  {errors.password}
                </span>
              )}
            </div>

            <label className="sb-login-auto-logout">
              <input
                type="checkbox"
                checked={autoLogout}
                onChange={(event) => setAutoLogout(event.target.checked)}
              />
              <span>Keluar otomatis setelah 30 menit tidak aktif</span>
            </label>

            <button className="sb-login-submit" type="submit">
              Masuk
            </button>
          </form>
        </section>
      </div>
    </section>
  )
}
