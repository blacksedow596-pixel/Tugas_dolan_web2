import React, { useState } from 'react'
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react'
import { loginGuru } from '../services/api'

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('ratna@asalink.sch.id')
  const [password, setPassword] = useState('guru123')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }
    setLoading(true)
    try {
      const result = await loginGuru(email.trim(), password)
      if (result?.guru) {
        localStorage.setItem('guru', JSON.stringify(result.guru))
      }
      onLoginSuccess(result)
    } catch (err) {
      setError(err.message || 'Gagal masuk. Pastikan server API & MySQL sudah berjalan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
        background:
          'radial-gradient(circle at top right, rgba(99, 89, 201, 0.14), transparent 36%), radial-gradient(circle at bottom left, rgba(199, 227, 250, 0.42), transparent 42%), var(--bg-canvas)',
      }}
    >
      <div
        className="form-card"
        style={{
          width: '100%',
          maxWidth: 440,
          padding: '32px 28px',
          borderRadius: 24,
          boxShadow: 'var(--shadow-lg)',
          marginBottom: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
          <div className="brand-mark">D</div>
          <div>
            <div className="brand-title">Dolan Arena</div>
            <div className="brand-sub">Portal Guru · MySQL</div>
          </div>
        </div>

        <div className="hero-eyebrow" style={{ marginBottom: 10 }}>
          <Sparkles size={13} />
          Masuk dengan akun database
        </div>
        <h1 className="page-title" style={{ fontSize: 24, marginBottom: 6 }}>
          Login Guru
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted)' }}>
          Masuk untuk mengelola bank soal, kelas, dan sesi game di MySQL.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field-group" style={{ marginBottom: 14 }}>
            <label className="field-label" htmlFor="guru-email">
              Email Guru
            </label>
            <input
              id="guru-email"
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ratna@asalink.sch.id"
            />
          </div>

          <div className="field-group" style={{ marginBottom: 16 }}>
            <label className="field-label" htmlFor="guru-password">
              Kata Sandi
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="guru-password"
                type={showPassword ? 'text' : 'password'}
                className="field-input"
                style={{ paddingRight: 42 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                background: 'var(--pink-50)',
                border: '1px solid var(--pink-200)',
                color: 'var(--pink-600)',
                fontSize: 12.5,
                fontWeight: 700,
                padding: '10px 12px',
                borderRadius: 11,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary-blue"
            style={{ width: '100%', padding: '12px 18px', borderRadius: 13 }}
          >
            <LogIn size={16} />
            {loading ? 'Memeriksa akun...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            padding: '10px 12px',
            borderRadius: 12,
            background: 'var(--deep-blue-50)',
            fontSize: 12,
            color: 'var(--text-muted)',
          }}
        >
          Akun bawaan seed: <strong style={{ color: 'var(--deep-blue-900)' }}>ratna@asalink.sch.id</strong> · sandi{' '}
          <strong style={{ color: 'var(--pink-600)' }}>guru123</strong>
        </div>
      </div>
    </div>
  )
}
