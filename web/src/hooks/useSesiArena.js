import { useCallback, useEffect, useState } from 'react'
import {
  cariSesiByKode,
  ambilDetailSesi,
  ambilSoalSesi,
  ambilProgresSesi,
  ambilPetakSesi,
  klaimPetakSesi,
  ubahProgresSesi,
  ubahStatusSesiRaw,
} from '../services/api.js'

// Hook SmartBoard: memuat sesi, peserta (live polling), soal, progres timer, dan papan petak Rebut Sawah.
export function useSesiArena(kodeRoom, denganPetak = false) {
  const [data, setData] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )
  const [koneksiBermasalah, setKoneksiBermasalah] = useState(false)

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true)
      setKoneksiBermasalah(false)
    }
    const onOffline = () => {
      setIsOnline(false)
      setKoneksiBermasalah(true)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const muatUlang = useCallback(async () => {
    if (!kodeRoom) {
      setError('Kode room tidak valid.')
      setMemuat(false)
      return
    }
    setMemuat(true)
    setError('')
    try {
      const sesi = await cariSesiByKode(kodeRoom)
      const butuhPetak = denganPetak || sesi.template === 'rebut_sawah'
      const [detail, soal, petak, progres] = await Promise.all([
        ambilDetailSesi(sesi.id).catch(() => null),
        ambilSoalSesi(sesi.id),
        butuhPetak ? ambilPetakSesi(sesi.id) : Promise.resolve([]),
        ambilProgresSesi(sesi.id),
      ])
      setData({
        sesi: detail || sesi,
        peserta: Array.isArray(detail?.peserta) ? detail.peserta : [],
        soal,
        petak,
        progres,
      })
      setKoneksiBermasalah(false)
    } catch (err) {
      setError(err.message || 'Gagal memuat sesi SmartBoard.')
      setKoneksiBermasalah(true)
    } finally {
      setMemuat(false)
    }
  }, [kodeRoom, denganPetak])

  useEffect(() => {
    muatUlang()
  }, [muatUlang])

  // Polling peserta (lobby & leaderboard) dan papan Rebut Sawah setiap 2.5 detik.
  useEffect(() => {
    if (!data?.sesi?.id || data.sesi.status === 'selesai') return undefined
    const sesiId = data.sesi.id
    const butuhPetak = denganPetak || data.sesi.template === 'rebut_sawah'
    const id = setInterval(async () => {
      try {
        const [detail, petak] = await Promise.all([
          ambilDetailSesi(sesiId),
          butuhPetak && data.sesi.status === 'berlangsung'
            ? ambilPetakSesi(sesiId)
            : Promise.resolve(null),
        ])
        setData((lama) => {
          if (!lama) return lama
          return {
            ...lama,
            peserta: Array.isArray(detail?.peserta) ? detail.peserta : lama.peserta,
            ...(petak ? { petak } : {}),
          }
        })
        setKoneksiBermasalah(false)
      } catch {
        setKoneksiBermasalah(true)
      }
    }, 2500)
    return () => clearInterval(id)
  }, [data?.sesi?.id, data?.sesi?.template, data?.sesi?.status, denganPetak])

  const simpanProgres = useCallback(
    async (progres) => {
      if (!data?.sesi?.id) return null
      if (data.sesi.status !== 'berlangsung') {
        return {
          ...progres,
          mulaiMs: Date.now(),
          serverOffsetMs: 0,
        }
      }
      const tersimpan = await ubahProgresSesi(data.sesi.id, progres)
      setData((lama) => (lama ? { ...lama, progres: tersimpan } : lama))
      return tersimpan
    },
    [data?.sesi?.id, data?.sesi?.status],
  )

  const ubahStatus = useCallback(
    async (status) => {
      if (!data?.sesi?.id) return
      await ubahStatusSesiRaw(data.sesi.id, status)
      await muatUlang()
    },
    [data?.sesi?.id, muatUlang],
  )

  const klaimPetak = useCallback(
    async (petakId, timPemilik) => {
      if (!data?.sesi?.id) return null
      const updated = await klaimPetakSesi(data.sesi.id, petakId, timPemilik)
      setData((lama) => {
        if (!lama) return lama
        return {
          ...lama,
          petak: lama.petak.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)),
        }
      })
      return updated
    },
    [data?.sesi?.id],
  )

  return {
    data,
    memuat,
    error,
    isOnline,
    koneksiBermasalah,
    muatUlang,
    simpanProgres,
    ubahStatus,
    klaimPetak,
  }
}
