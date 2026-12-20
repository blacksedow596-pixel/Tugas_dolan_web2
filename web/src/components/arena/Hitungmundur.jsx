import { useEffect, useState } from 'react'

// Hitung mundur durasi soal yang tersinkronisasi dengan server (identik dengan API DOLAN v2).
export default function Hitungmundur({ detik, kunci, mulaiMs, selisihMs = 0, berhenti, onHabis }) {
  const durasi = Number(detik) || 30
  const waktuServer = () => Date.now() + selisihMs
  const [sisa, setSisa] = useState(durasi)

  useEffect(() => {
    setSisa(
      mulaiMs == null
        ? durasi
        : Math.max(0, Math.ceil(durasi - (waktuServer() - mulaiMs) / 1000)),
    )
  }, [durasi, kunci, mulaiMs, selisihMs])

  useEffect(() => {
    if (berhenti || sisa <= 0 || mulaiMs == null) return undefined
    let sudahHabis = false
    const perbarui = () => {
      const berikutnya = Math.max(0, Math.ceil(durasi - (waktuServer() - mulaiMs) / 1000))
      setSisa(berikutnya)
      if (berikutnya === 0 && !sudahHabis) {
        sudahHabis = true
        onHabis?.()
      }
    }
    const id = setInterval(perbarui, 200)
    perbarui()
    return () => clearInterval(id)
  }, [durasi, kunci, mulaiMs, selisihMs, berhenti, onHabis, sisa])

  const persen = Math.max(0, Math.min(100, (sisa / durasi) * 100))

  return (
    <div className="v2a-timer-wrap">
      <div className={`v2a-timer ${sisa <= 5 ? 'hampir' : ''}`} aria-live="polite">
        {sisa}s
      </div>
      <div className="v2a-progres">
        <span style={{ width: `${persen}%` }} />
      </div>
    </div>
  )
}
