import {
  dummyKuis,
  dummySoal,
  dummyKelas,
  dummySesi,
  dummyPeringkat,
} from '../data/dummy.js'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Tahap 3 (Integrasi Database Asli): false. Ubah ke true jika ingin mode offline/dummy.
export const PAKAI_DUMMY = false

async function panggil(url, opsi = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(`${BASE}/api${url}`, {
    ...opsi,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opsi.headers || {}),
    },
  })
  const json = await res.json()
  if (res.status === 401) {
    localStorage.removeItem('token')
  }
  if (!res.ok) throw new Error(json.pesan || 'Terjadi kesalahan pada server')
  return json.data
}

function getQuizAccent(indexOrId) {
  const accents = ['deep-blue', 'pink', 'gradient']
  const num = Number(indexOrId) || 1
  return accents[(num - 1) % accents.length]
}

function normalizeQuizFromApi(k) {
  const words = String(k.judul || 'KS').trim().split(/\s+/)
  const code =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : String(k.judul || 'KS').slice(0, 2).toUpperCase()
  return {
    id: String(k.id),
    code,
    name: k.judul,
    badge: k.status === 'siap' ? 'Aktif' : 'Draf',
    shortDesc: `${k.mapel} · ${k.bab}`,
    detailDesc: `${k.mapel} · ${k.bab} (${k.kelas_sasaran || 'XI IPA 2'})`,
    timing: '15–30s',
    chapterDefault: k.bab,
    mapel: k.mapel,
    kelasSasaran: k.kelas_sasaran,
    accent: getQuizAccent(k.id),
  }
}

function normalizeQuestionFromApi(s) {
  const opsiObj = { A: '', B: '', C: '', D: '' }
  let kunci = 'A'
  if (Array.isArray(s.opsi)) {
    s.opsi.forEach((o) => {
      opsiObj[o.huruf] = o.teks
      if (o.is_kunci || o.kunci) kunci = o.huruf
    })
  }
  const kes = s.kesulitan
    ? s.kesulitan.charAt(0).toUpperCase() + s.kesulitan.slice(1)
    : 'Sedang'
  return {
    id: String(s.id),
    quizId: String(s.kuis_id),
    mapel: s.mapel || 'Matematika',
    bab: s.bab || 'Bab 1',
    tipe:
      s.tipe === 'benar_salah'
        ? 'Benar / Salah'
        : s.tipe === 'isian'
          ? 'Isian singkat'
          : 'Pilihan ganda',
    bloom: s.bloom || 'C3',
    kesulitan: kes,
    durasi: Number(s.durasi_detik) || 30,
    reviewed: true,
    teks: s.teks,
    opsi: opsiObj,
    kunci,
    pembahasan: s.pembahasan || '',
  }
}

function normalizeSessionFromApi(s) {
  const statusMap = {
    berlangsung: 'ongoing',
    terjadwal: 'scheduled',
    selesai: 'completed',
    draf: 'draft',
  }
  return {
    id: String(s.id),
    quizId: String(s.kuis_id),
    kelasId: String(s.kelas_id),
    kelas: s.kelas_nama || 'XI IPA 2',
    bab: s.bab || 'Bab 1',
    nama: s.nama,
    template: s.template || 'speed_clash',
    mode: s.mode || 'latihan',
    kodeRoom: s.kode_room,
    status: statusMap[s.status] || s.status || 'scheduled',
    jadwal: s.jadwal || '',
    jumlahSoal: Number(s.jumlah_soal) || 10,
  }
}

function toApiSoalPayload(soal) {
  const opsiArr = ['A', 'B', 'C', 'D'].map((huruf) => ({
    huruf,
    teks: soal.opsi?.[huruf] || '',
    kunci: soal.kunci === huruf,
  }))
  return {
    kuisId: Number(soal.quizId) || 1,
    tipe:
      soal.tipe === 'Benar / Salah'
        ? 'benar_salah'
        : soal.tipe === 'Isian singkat'
          ? 'isian'
          : 'pilihan_ganda',
    teks: soal.teks,
    bloom: String(soal.bloom || 'C3').slice(0, 2),
    kesulitan: String(soal.kesulitan || 'sedang').toLowerCase(),
    durasiDetik: Number(soal.durasi) || 30,
    pembahasan: soal.pembahasan || '',
    opsi: opsiArr,
  }
}

// ===== AUTH & SMARTBOARD PAIRING =====
export async function loginGuru(email, password) {
  if (PAKAI_DUMMY) {
    const dummy = {
      token: 'dummy-jwt-token',
      guru: { id: 1, nama: email.split('@')[0] || 'Guru', email },
    }
    localStorage.setItem('token', dummy.token)
    return dummy
  }
  const data = await panggil('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (data?.token) localStorage.setItem('token', data.token)
  return data
}

export function logoutGuru() {
  localStorage.removeItem('token')
  localStorage.removeItem('guru')
}

export async function pairingSmartboard(kodePairing, nama) {
  if (PAKAI_DUMMY) return { terhubung: true, kodePairing }
  return panggil('/auth/pairing', {
    method: 'POST',
    body: JSON.stringify({ kodePairing, nama }),
  })
}

// ===== KUIS & SOAL =====
export async function ambilDaftarKuis() {
  if (PAKAI_DUMMY) return dummyKuis
  const rows = await panggil('/kuis')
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
  const payload = {
    judul: kuis.name,
    mapel: kuis.mapel || 'Matematika',
    bab: kuis.chapterDefault || 'Bab 1',
    kelasSasaran: kuis.kelasSasaran || 'XI IPA 2',
    status: 'siap',
  }
  const saved = isUpdate
    ? await panggil(`/kuis/${kuis.id}`, { method: 'PUT', body: JSON.stringify(payload) })
    : await panggil('/kuis', { method: 'POST', body: JSON.stringify(payload) })
  return normalizeQuizFromApi(saved)
}

export async function hapusKuis(id) {
  if (PAKAI_DUMMY) return { id }
  return panggil(`/kuis/${id}`, { method: 'DELETE' })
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

export async function ambilSiswaKelas(kelasId) {
  if (PAKAI_DUMMY) return dummyPeringkat
  return panggil(`/kelas/${kelasId}/siswa`)
}

// ===== SESI & LAPORAN =====
export async function ambilDaftarSesi(status = '') {
  if (PAKAI_DUMMY) {
    return status ? dummySesi.filter((s) => s.status === status) : dummySesi
  }
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  const rows = await panggil(`/sesi${query}`)
  return rows.map(normalizeSessionFromApi)
}

export async function buatSesi(sesi) {
  if (PAKAI_DUMMY) return { ...sesi, kodeRoom: '482913' }
  const saved = await panggil('/sesi', {
    method: 'POST',
    body: JSON.stringify({
      kuisId: Number(sesi.quizId) || 1,
      kelasId: sesi.kelasId ? Number(sesi.kelasId) : undefined,
      kelas: sesi.kelas,
      nama: sesi.nama,
      template: sesi.template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash',
      mode: sesi.mode || 'latihan',
      status: 'terjadwal',
      jadwal: sesi.jadwal || null,
    }),
  })
  return normalizeSessionFromApi(saved)
}

export async function ubahSesi(id, payload) {
  if (PAKAI_DUMMY) return { id, ...payload }
  const updated = await panggil(`/sesi/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
  return normalizeSessionFromApi(updated)
}

export async function hapusSesi(id) {
  if (PAKAI_DUMMY) return { id }
  return panggil(`/sesi/${id}`, { method: 'DELETE' })
}

export async function ambilLaporanKelas(kelasId) {
  if (PAKAI_DUMMY) return []
  return panggil(`/laporan/kelas/${kelasId}`)
}
