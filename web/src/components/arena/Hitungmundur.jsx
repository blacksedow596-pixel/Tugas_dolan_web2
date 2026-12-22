import { useEffect, useRef, useState } from 'react'

// Hitung mundur durasi soal yang tersinkronisasi dengan server.
export default function Hitungmundur({ detik, kunci, mulaiMs, selisihMs = 0, berhenti, onHabis }) {
  const durasi = Number(detik) || 30
  const [sisa, setSisa] = useState(durasi)
  const sudahHabisRef = useRef(false)
  const onHabisRef = useRef(onHabis)

  useEffect(() => {
    onHabisRef.current = onHabis
  }, [onHabis])

  useEffect(() => {
    sudahHabisRef.current = false
    const hitung = () =>
      mulaiMs == null
        ? durasi
        : Math.max(0, Math.ceil(durasi - (Date.now() + selisihMs - mulaiMs) / 1000))
    const awal = hitung()
    setSisa(awal)

    if (berhenti || mulaiMs == null) return undefined
    if (awal === 0) {
      if (!sudahHabisRef.current) {
        sudahHabisRef.current = true
        onHabisRef.current?.()
      }
      return undefined
    }

    const id = setInterval(() => {
      const berikutnya = hitung()
      setSisa(berikutnya)
      if (berikutnya === 0) {
        clearInterval(id)
        if (!sudahHabisRef.current) {
          sudahHabisRef.current = true
          onHabisRef.current?.()
        }
      }
    }, 250)
    return () => clearInterval(id)
  }, [durasi, kunci, mulaiMs, selisihMs, berhenti])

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
