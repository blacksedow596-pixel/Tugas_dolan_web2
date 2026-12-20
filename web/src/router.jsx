// Pemetaan rute PDF Bab 4 (/guru/... dan /arena/...) ke halaman aplikasi
export const PAGE_TO_PATH = {
  login: '/login',
  beranda: '/guru',
  dashboard: '/guru/bank-soal',
  'buat-kuis': '/guru/kuis/baru',
  'edit-kuis': '/guru/kuis/edit',
  'hapus-kuis': '/guru/kuis/arsip',
  'tambah-soal': '/guru/soal/baru',
  'buat-sesi': '/guru/sesi',
  'buat-sesi-form': '/guru/sesi/baru',
  'edit-sesi-form': '/guru/sesi/edit',
  'ruang-kuis': '/guru/ruang-kuis',
  'ruang-kuis-game': '/guru/ruang-kuis/main',
  kelas: '/guru/kelas',
  laporan: '/guru/laporan',
  pengaturan: '/guru/pengaturan',
  smartboard: '/arena',
  'smartboard-login': '/arena',
  'smartboard-beranda': '/arena/beranda',
  'smartboard-speed': '/arena/speed',
  'smartboard-sawah': '/arena/sawah',
}

export function resolvePageFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/login') return { page: 'login' }
  if (clean === '/' || clean === '/guru/bank-soal') return { page: 'dashboard' }
  if (clean === '/guru') return { page: 'beranda' }
  if (clean === '/guru/kuis/baru') return { page: 'buat-kuis' }
  if (clean === '/guru/kuis/edit') return { page: 'edit-kuis' }
  if (clean === '/guru/kuis/hapus' || clean === '/guru/kuis/arsip') return { page: 'hapus-kuis' }
  if (clean === '/guru/soal/baru' || /^\/guru\/soal\/[^/]+\/edit$/.test(clean)) {
    return { page: 'tambah-soal' }
  }
  if (clean === '/guru/sesi') return { page: 'buat-sesi' }
  if (clean === '/guru/sesi/baru') return { page: 'buat-sesi-form' }
  if (clean === '/guru/sesi/edit') return { page: 'edit-sesi-form' }
  if (clean === '/guru/ruang-kuis') return { page: 'ruang-kuis' }
  if (clean === '/guru/ruang-kuis/main') return { page: 'ruang-kuis-game' }
  if (clean === '/guru/kelas') return { page: 'kelas' }
  if (clean === '/guru/laporan') return { page: 'laporan' }
  if (clean === '/guru/pengaturan') return { page: 'pengaturan' }

  // Rute SmartBoard (sama seperti API DOLAN v2)
  if (clean === '/arena') return { page: 'smartboard', arenaScreen: 'login', kodeRoom: '' }
  if (clean === '/arena/beranda') return { page: 'smartboard', arenaScreen: 'beranda', kodeRoom: '' }
  const matchSpeed = clean.match(/^\/arena\/speed\/([^/]+)$/)
  if (matchSpeed) {
    return { page: 'smartboard', arenaScreen: 'speed', kodeRoom: decodeURIComponent(matchSpeed[1]) }
  }
  const matchSawah = clean.match(/^\/arena\/sawah\/([^/]+)$/)
  if (matchSawah) {
    return { page: 'smartboard', arenaScreen: 'sawah', kodeRoom: decodeURIComponent(matchSawah[1]) }
  }
  if (clean.startsWith('/arena')) return { page: 'smartboard', arenaScreen: 'beranda', kodeRoom: '' }

  return { page: 'dashboard' }
}

export function alamatArena(sesi) {
  const jenis = sesi?.template === 'rebut_sawah' ? 'sawah' : 'speed'
  const kode = sesi?.kodeRoom || sesi?.kode_room || ''
  return `/arena/${jenis}/${kode}`
}
