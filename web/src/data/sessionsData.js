function localDateTime(dayOffset, hour, minute) {
  const date = new Date()
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hour, minute, 0, 0)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hour)}:${pad(minute)}`
}

export const INITIAL_SESSIONS = [
  {
    id: 'session-1',
    nama: 'Pemanasan Bab 3',
    quizId: 'speed-clash',
    kelas: 'XI IPA 2',
    bab: 'Bab 3 · Barisan dan deret',
    jadwal: localDateTime(0, 7, 30),
    status: 'ongoing',
    mode: 'latihan',
    jumlahSoal: 12,
  },
  {
    id: 'session-2',
    nama: 'Turnamen fungsi',
    quizId: 'territory-grid',
    kelas: 'X IPA 1',
    bab: 'Bab 2 · Fungsi kuadrat',
    jadwal: localDateTime(3, 9, 0),
    status: 'scheduled',
    mode: 'arena',
    jumlahSoal: 10,
  },
  {
    id: 'session-3',
    nama: 'Remedial Bab 3',
    quizId: 'speed-clash',
    kelas: 'XI IPA 2',
    bab: 'Bab 3 · Barisan dan deret',
    jadwal: localDateTime(4, 10, 15),
    status: 'scheduled',
    mode: 'latihan',
    jumlahSoal: 10,
  },
  {
    id: 'session-4',
    nama: 'Kuis gerak manusia',
    quizId: 'speed-clash',
    kelas: 'XI IPA 1',
    bab: 'Bab 3 · Barisan dan deret',
    jadwal: localDateTime(-7, 8, 0),
    status: 'completed',
    mode: 'latihan',
    jumlahSoal: 12,
  },
  {
    id: 'session-5',
    nama: 'Rebut Sawah Eksponen',
    quizId: 'coin-wager',
    kelas: 'X IPA 1',
    bab: 'Bab 1 · Eksponen & logaritma',
    jadwal: '',
    status: 'draft',
    mode: 'arena',
    jumlahSoal: 10,
  },
]
