import {
  dummyKuis,
  dummySoal,
  dummyKelas,
  dummySesi,
  dummyPeringkat,
} from '../data/dummy.js'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Integrasi Database Asli: false. Ubah ke true jika ingin mode offline/dummy.
export const PAKAI_DUMMY = false

export class GalatApi extends Error {
  constructor(pesan, status) {
    super(pesan)
    this.status = status
  }
}

async function panggil(url, opsi = {}) {
  const token = localStorage.getItem('token')
  let res
  try {
    res = await fetch(`${BASE}/api${url}`, {
      ...opsi,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opsi.headers || {}),
      },
    })
  } catch {
    throw new GalatApi(`Tidak bisa terhubung ke API (${BASE}). Pastikan API sudah berjalan.`, 0)
  }

  const json = await res.json().catch(() => null)
  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('guru')
  }
  if (!res.ok) {
    throw new GalatApi(json?.pesan || `Terjadi kesalahan pada server (${res.status})`, res.status)
  }
  return json.data
}

async function mintaProgres(url, opsi = {}) {
  const mulaiMs = Date.now()
  const progres = await panggil(url, opsi)
  const selesaiMs = Date.now()
  const waktuServer = Number(progres?.serverNowMs)
  return {
    ...progres,
    serverOffsetMs: Number.isFinite(waktuServer)
      ? waktuServer - (mulaiMs + selesaiMs) / 2
      : 0,
  }
}

function getQuizAccent(indexOrId) {
  const accents = ['deep-blue', 'pink', 'gradient']
  const num = Number(indexOrId) || 1
  return accents[(num - 1) % accents.length]
}

function keInputWaktu(teks) {
  if (!teks) return ''
  return String(teks).replace(' ', 'T').slice(0, 16)
}

function keDbWaktu(val) {
  if (!val) return null
  return String(val).replace('T', ' ').slice(0, 19)
}

export function normalizeQuizFromApi(k) {
  const words = String(k.judul || 'KS').trim().split(/\s+/)
  const code =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : String(k.judul || 'KS').slice(0, 2).toUpperCase()
  const babLabel = k.bab || 'Bab 1'
  return {
    id: String(k.id),
    code,
    name: k.judul,
    badge: k.diarsipkan ? 'Diarsipkan' : k.status === 'siap' ? 'Aktif' : 'Draf',
    status: k.status || 'draf',
    diarsipkan: Boolean(k.diarsipkan),
    shortDesc: `${k.mapel} · ${babLabel}`,
    detailDesc: `${k.mapel} · ${babLabel}${k.kelasSasaran || k.kelas_sasaran ? ` (${k.kelasSasaran || k.kelas_sasaran})` : ''}`,
    timing: '15–60s',
    chapterDefault: babLabel,
    mapel: k.mapel || 'Matematika',
    kelasSasaran: k.kelasSasaran || k.kelas_sasaran || 'XI',
    jumlahSoal: Number(k.jumlahSoal ?? k.jumlah_soal ?? 0),
    sebaranBloom: k.sebaranBloom || { rendah: 0, sedang: 0, hots: 0 },
    accent: getQuizAccent(k.id),
  }
}

export function normalizeQuestionFromApi(s) {
  const opsiObj = { A: '', B: '', C: '', D: '' }
  let kunci = 'A'
  if (Array.isArray(s.opsi)) {
    if (s.tipe === 'isian') {
      const k = s.opsi[0]
      opsiObj.A = k?.teks || ''
      kunci = 'A'
      delete opsiObj.B
      delete opsiObj.C
      delete opsiObj.D
    } else if (s.tipe === 'benar_salah' || s.tipe === 'bs') {
      delete opsiObj.C
      delete opsiObj.D
      s.opsi.forEach((o) => {
        opsiObj[o.huruf] = o.teks
        if (o.kunci || o.is_kunci) kunci = o.huruf
      })
    } else {
      s.opsi.forEach((o) => {
        opsiObj[o.huruf] = o.teks
        if (o.kunci || o.is_kunci) kunci = o.huruf
      })
    }
  }
  const kes = s.kesulitan
    ? s.kesulitan.charAt(0).toUpperCase() + s.kesulitan.slice(1)
    : 'Sedang'
  return {
    id: String(s.id),
    quizId: String(s.kuisId ?? s.kuis_id),
    mapel: s.mapel || 'Matematika',
    bab: s.bab || 'Bab 1',
    tipe:
      s.tipe === 'bs' || s.tipe === 'benar_salah'
        ? 'Benar / Salah'
        : s.tipe === 'isian'
          ? 'Isian singkat'
          : 'Pilihan ganda',
    rawTipe: s.tipe,
    bloom: s.bloom || 'C3',
    kesulitan: kes,
    durasi: Number(s.durasiDetik ?? s.durasi_detik) || 30,
    reviewed: true,
    teks: s.teks,
    opsi: opsiObj,
    rawOpsi: Array.isArray(s.opsi) ? s.opsi : [],
    kunci,
    pembahasan: s.pembahasan || '',
  }
}

export function normalizeSessionFromApi(s) {
  const statusMap = {
    berlangsung: 'ongoing',
    terjadwal: 'scheduled',
    selesai: 'completed',
    draf: 'draft',
  }
  const rawStatus = s.status || 'draf'
  return {
    id: String(s.id),
    quizId: String(s.kuisId ?? s.kuis_id),
    kuisJudul: s.kuisJudul || s.kuis_judul || '',
    kelasId: String(s.kelasId ?? s.kelas_id),
    kelas: s.kelasNama || s.kelas_nama || '',
    kelasNama: s.kelasNama || s.kelas_nama || '',
    bab: s.kuisJudul || s.kuis_judul || s.bab || 'Bab 1',
    nama: s.nama,
    template: s.template || 'speed_clash',
    mode: s.mode || 'latihan',
    kodeRoom: s.kodeRoom || s.kode_room || '',
    status: statusMap[rawStatus] || rawStatus,
    rawStatus,
    diarsipkan: Boolean(s.diarsipkan),
    jadwal: keInputWaktu(s.jadwal),
    rawJadwal: s.jadwal || null,
    jumlahSoal: Number(s.jumlahSoal ?? s.jumlah_soal) || 10,
    durasiDetik:
      s.durasiDetik === null || s.durasiDetik === undefined
        ? null
        : Number(s.durasiDetik),
    jumlahPeserta: Number(s.jumlahPeserta ?? s.jumlah_peserta ?? 0),
  }
}

function toApiSoalPayload(soal) {
  let tipe = 'pilihan_ganda'
  if (soal.tipe === 'Benar / Salah' || soal.tipe === 'benar_salah' || soal.tipe === 'bs') {
    tipe = 'benar_salah'
  } else if (soal.tipe === 'Isian singkat' || soal.tipe === 'isian') {
    tipe = 'isian'
  }

  let opsiArr = []
  if (tipe === 'isian') {
    opsiArr = [{ huruf: 'A', teks: soal.opsi?.A || '', kunci: true }]
  } else if (tipe === 'benar_salah') {
    opsiArr = [
      { huruf: 'A', teks: soal.opsi?.A || 'Benar', kunci: soal.kunci === 'A' },
      { huruf: 'B', teks: soal.opsi?.B || 'Salah', kunci: soal.kunci === 'B' },
    ]
  } else {
    opsiArr = ['A', 'B', 'C', 'D'].map((huruf) => ({
      huruf,
      teks: soal.opsi?.[huruf] || '',
      kunci: soal.kunci === huruf,
    }))
  }

  return {
    kuisId: Number(soal.quizId) || 1,
    tipe,
    teks: soal.teks,
    bloom: String(soal.bloom || 'C3').slice(0, 2).toUpperCase(),
    kesulitan: String(soal.kesulitan || 'sedang').toLowerCase(),
    durasiDetik: Number(soal.durasi) || 30,
    pembahasan: soal.pembahasan || '',
    opsi: opsiArr,
  }
}

function toApiStatus(status) {
  const map = {
    ongoing: 'berlangsung',
    scheduled: 'terjadwal',
    completed: 'selesai',
    draft: 'draf',
    berlangsung: 'berlangsung',
    terjadwal: 'terjadwal',
    selesai: 'selesai',
    draf: 'draf',
  }
  return map[status] || 'draf'
}

// ===== AUTH =====
export async function loginGuru(email, kataSandi) {
  if (PAKAI_DUMMY) {
    const dummy = {
      token: 'dummy-jwt-token',
      guru: { id: 1, nama: email.split('@')[0] || 'Guru', email },
    }
    localStorage.setItem('token', dummy.token)
    localStorage.setItem('guru', JSON.stringify(dummy.guru))
    return dummy
  }
  const data = await panggil('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, kataSandi }),
  })
  if (data?.token) localStorage.setItem('token', data.token)
  if (data?.guru) localStorage.setItem('guru', JSON.stringify(data.guru))
  return data
}

export function logoutGuru() {
  localStorage.removeItem('token')
  localStorage.removeItem('guru')
}

export function ambilGuruTersimpan() {
  try {
    return JSON.parse(localStorage.getItem('guru') || 'null')
  } catch {
    return null
  }
}

export function sudahLogin() {
  return PAKAI_DUMMY || Boolean(localStorage.getItem('token'))
}

export async function ambilProfil() {
  return panggil('/auth/saya')
}

export async function ubahProfil(data) {
  const hasil = await panggil('/auth/profil', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
  localStorage.setItem('guru', JSON.stringify(hasil))
  return hasil
}

export async function gantiKataSandi(kataSandiLama, kataSandiBaru) {
  return panggil('/auth/kata-sandi', {
    method: 'PUT',
    body: JSON.stringify({ kataSandiLama, kataSandiBaru }),
  })
}

export async function ambilDashboard() {
  return panggil('/dashboard')
}

// ===== KUIS & SOAL =====
export async function ambilDaftarKuis(arsip = 'semua') {
  if (PAKAI_DUMMY) return dummyKuis
  const rows = await panggil(`/kuis?arsip=${encodeURIComponent(arsip)}`)
  return rows.map(normalizeQuizFromApi)
}

export async function ambilDaftarSoal(kuisId) {
  if (PAKAI_DUMMY) return dummySoal
  const query = kuisId ? `?kuisId=${encodeURIComponent(kuisId)}` : ''
  const rows = await panggil(`/soal${query}`)
  return rows.map(normalizeQuestionFromApi)
}

export async function ambilDetailKuis(kuisId) {
  if (PAKAI_DUMMY) {
    return {
      ...dummyKuis.find((k) => k.id === kuisId),
      soal: dummySoal.filter((s) => s.quizId === kuisId),
    }
  }
  const data = await panggil(`/kuis/${kuisId}`)
  return {
    ...normalizeQuizFromApi(data),
    soal: Array.isArray(data.soal) ? data.soal.map(normalizeQuestionFromApi) : [],
  }
}

export async function simpanKuis(kuis, isUpdate = false) {
  if (PAKAI_DUMMY) return kuis
  const rawKelas = String(kuis.kelasSasaran || 'XI').trim().slice(0, 10)
  const payload = {
    judul: String(kuis.name || kuis.judul || '').trim(),
    mapel: String(kuis.mapel || 'Matematika').trim(),
    bab: String(kuis.chapterDefault || kuis.bab || '').trim(),
    kelasSasaran: rawKelas,
    // Di API v2, kuis baru belum punya soal jadi wajib dibuat sebagai 'draf'.
    status: isUpdate ? (kuis.status || 'draf') : 'draf',
  }
  const saved = isUpdate
    ? await panggil(`/kuis/${kuis.id}`, { method: 'PUT', body: JSON.stringify(payload) })
    : await panggil('/kuis', { method: 'POST', body: JSON.stringify(payload) })
  return normalizeQuizFromApi(saved)
}

export async function arsipKuis(id, diarsipkan = true) {
  if (PAKAI_DUMMY) return { id, diarsipkan }
  const saved = await panggil(`/kuis/${id}/arsip`, {
    method: 'PATCH',
    body: JSON.stringify({ diarsipkan }),
  })
  return normalizeQuizFromApi(saved)
}

export async function simpanSoal(soal) {
  if (PAKAI_DUMMY) return soal
  const saved = await panggil('/soal', {
    method: 'POST',
    body: JSON.stringify(toApiSoalPayload(soal)),
  })
  return normalizeQuestionFromApi(saved)
}

export async function ubahSoal(id, soal) {
  if (PAKAI_DUMMY) return { id, ...soal }
  const updated = await panggil(`/soal/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toApiSoalPayload(soal)),
  })
  return normalizeQuestionFromApi(updated)
}

export async function hapusSoal(id) {
  if (PAKAI_DUMMY) return { id }
  return panggil(`/soal/${id}`, { method: 'DELETE' })
}

// ===== KELAS & SISWA =====
export async function ambilDaftarKelas() {
  if (PAKAI_DUMMY) return dummyKelas
  return panggil('/kelas')
}

export async function buatKelas(kelas) {
  if (PAKAI_DUMMY) return kelas
  return panggil('/kelas', { method: 'POST', body: JSON.stringify(kelas) })
}

export async function ubahKelas(id, kelas) {
  return panggil(`/kelas/${id}`, { method: 'PUT', body: JSON.stringify(kelas) })
}

export async function hapusKelas(id) {
  return panggil(`/kelas/${id}`, { method: 'DELETE' })
}

export async function ambilSiswaKelas(kelasId) {
  if (PAKAI_DUMMY) return dummyPeringkat
  return panggil(`/kelas/${kelasId}/siswa`)
}

export async function tambahSiswa(kelasId, data) {
  return panggil(`/kelas/${kelasId}/siswa`, { method: 'POST', body: JSON.stringify(data) })
}

export async function acakTim(kelasId) {
  return panggil(`/kelas/${kelasId}/acak-tim`, { method: 'POST' })
}

export async function ubahSiswa(id, data) {
  return panggil(`/siswa/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function hapusSiswa(id) {
  return panggil(`/siswa/${id}`, { method: 'DELETE' })
}

// ===== SESI & ARENA SMARTBOARD =====
export async function ambilDaftarSesi(status = '', arsip = 'semua') {
  if (PAKAI_DUMMY) {
    return status ? dummySesi.filter((s) => s.status === status) : dummySesi
  }
  const params = new URLSearchParams()
  if (status) params.set('status', toApiStatus(status))
  if (arsip) params.set('arsip', arsip)
  const q = params.toString() ? `?${params.toString()}` : ''
  const rows = await panggil(`/sesi${q}`)
  return rows.map(normalizeSessionFromApi)
}

export async function ambilDaftarSesiRaw(status = '', arsip = 'false') {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (arsip) params.set('arsip', arsip)
  const q = params.toString() ? `?${params.toString()}` : ''
  return panggil(`/sesi${q}`)
}

export async function cariSesiByKode(kodeRoom) {
  const rows = await panggil(`/sesi?kodeRoom=${encodeURIComponent(kodeRoom)}&arsip=semua`)
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new GalatApi(`Sesi dengan kode room ${kodeRoom} tidak ditemukan`, 404)
  }
  return rows[0]
}

export async function ambilDetailSesi(id) {
  return panggil(`/sesi/${id}`)
}

export async function ambilSoalSesi(id) {
  return panggil(`/sesi/${id}/soal`)
}

export async function ambilProgresSesi(id) {
  return mintaProgres(`/sesi/${id}/progres`)
}

export async function ubahProgresSesi(id, data) {
  return mintaProgres(`/sesi/${id}/progres`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function ambilPetakSesi(id) {
  return panggil(`/sesi/${id}/petak`)
}

export async function klaimPetakSesi(sesiId, petakId, timPemilik) {
  return panggil(`/sesi/${sesiId}/petak/${petakId}`, {
    method: 'PUT',
    body: JSON.stringify({ timPemilik }),
  })
}

export async function ambilStatistikSoalSesi(sesiId, soalId) {
  return panggil(`/sesi/${sesiId}/statistik?soalId=${encodeURIComponent(soalId)}`)
}

export async function buatSesi(sesi) {
  if (PAKAI_DUMMY) return { ...sesi, kodeRoom: '482913' }
  const status = toApiStatus(sesi.status || 'terjadwal')
  // API v2 hanya menerima 'draf' atau 'terjadwal' saat membuat sesi baru.
  const createStatus = status === 'ongoing' || status === 'berlangsung' ? 'terjadwal' : status === 'completed' || status === 'selesai' ? 'draf' : status
  const durasiVal =
    sesi.durasiDetik !== undefined && sesi.durasiDetik !== null && sesi.durasiDetik !== ''
      ? Number(sesi.durasiDetik)
      : null
  const saved = await panggil('/sesi', {
    method: 'POST',
    body: JSON.stringify({
      kuisId: Number(sesi.quizId ?? sesi.kuisId),
      kelasId: Number(sesi.kelasId),
      nama: sesi.nama,
      template: sesi.template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash',
      mode: sesi.mode === 'arena' ? 'arena' : 'latihan',
      jumlahSoal: Number(sesi.jumlahSoal) || 1,
      durasiDetik: durasiVal,
      status: createStatus,
      jadwal: createStatus === 'terjadwal' ? keDbWaktu(sesi.jadwal) : null,
    }),
  })
  return normalizeSessionFromApi(saved)
}

export async function ubahSesi(id, payload) {
  if (PAKAI_DUMMY) return { id, ...payload }
  const body = {}
  if (payload.nama !== undefined) body.nama = payload.nama
  if (payload.quizId !== undefined || payload.kuisId !== undefined) {
    body.kuisId = Number(payload.quizId ?? payload.kuisId)
  }
  if (payload.kelasId !== undefined) body.kelasId = Number(payload.kelasId)
  if (payload.template !== undefined) {
    body.template = payload.template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash'
  }
  if (payload.mode !== undefined) body.mode = payload.mode === 'arena' ? 'arena' : 'latihan'
  if (payload.jumlahSoal !== undefined) body.jumlahSoal = Number(payload.jumlahSoal)
  if (payload.durasiDetik !== undefined) {
    body.durasiDetik =
      payload.durasiDetik === null || payload.durasiDetik === ''
        ? null
        : Number(payload.durasiDetik)
  }
  if (payload.status !== undefined) body.status = toApiStatus(payload.status)
  if (payload.jadwal !== undefined) body.jadwal = payload.jadwal ? keDbWaktu(payload.jadwal) : null

  const updated = await panggil(`/sesi/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  return normalizeSessionFromApi(updated)
}

export async function ubahStatusSesiRaw(id, status) {
  return panggil(`/sesi/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

export async function duplikatSesi(id) {
  const saved = await panggil(`/sesi/${id}/duplikat`, { method: 'POST' })
  return normalizeSessionFromApi(saved)
}

export async function arsipSesi(id, diarsipkan = true) {
  if (PAKAI_DUMMY) return { id, diarsipkan }
  const saved = await panggil(`/sesi/${id}/arsip`, {
    method: 'PATCH',
    body: JSON.stringify({ diarsipkan }),
  })
  return normalizeSessionFromApi(saved)
}

export async function ambilLaporanKelas(kelasId, { kuisId, dari, sampai } = {}) {
  if (PAKAI_DUMMY) return null
  const params = new URLSearchParams()
  if (kuisId && kuisId !== 'all') params.set('kuisId', kuisId)
  if (dari) params.set('dari', dari)
  if (sampai) params.set('sampai', sampai)
  const q = params.toString() ? `?${params.toString()}` : ''
  return panggil(`/laporan/kelas/${kelasId}${q}`)
}
