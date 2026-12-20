import { useCallback, useEffect, useState } from 'react'
import {
  cariSesiByKode,
  ambilSoalSesi,
  ambilProgresSesi,
  ambilPetakSesi,
  ubahProgresSesi,
  ubahStatusSesiRaw,
} from '../services/api.js'

// Hook SmartBoard yang identik dengan API DOLAN v2: memuat sesi berdasarkan kode room,
// soal (dengan durasi sesi bila disetel), progres timer, dan papan petak Rebut Sawah.
export function useSesiArena(kodeRoom, denganPetak = false) {
  const [data, setData] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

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
      const [soal, petak, progres] = await Promise.all([
        ambilSoalSesi(sesi.id),
        butuhPetak ? ambilPetakSesi(sesi.id) : Promise.resolve([]),
        ambilProgresSesi(sesi.id),
      ])
      setData({ sesi, soal, petak, progres })
    } catch (err) {
      setError(err.message || 'Gagal memuat sesi SmartBoard.')
    } finally {
      setMemuat(false)
    }
  }, [kodeRoom, denganPetak])

  useEffect(() => {
    muatUlang()
  }, [muatUlang])

  // Refresh papan Rebut Sawah secara berkala saat sesi berlangsung agar perebutan petak langsung tampil.
  useEffect(() => {
    if (!data?.sesi?.id || data.sesi.template !== 'rebut_sawah' || data.sesi.status !== 'berlangsung') {
      return undefined
    }
    const id = setInterval(async () => {
      try {
        const petak = await ambilPetakSesi(data.sesi.id)
        setData((lama) => (lama ? { ...lama, petak } : lama))
      } catch {
        // abaikan error polling sementara
      }
    }, 3000)
    return () => clearInterval(id)
  }, [data?.sesi?.id, data?.sesi?.template, data?.sesi?.status])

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

  return { data, memuat, error, muatUlang, simpanProgres, ubahStatus }
}
