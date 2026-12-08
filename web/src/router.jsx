// Pemetaan rute PDF Bab 4 (/guru/... dan /arena/...) ke halaman aplikasi
export const PAGE_TO_PATH = {
  login: '/login',
  beranda: '/guru',
  dashboard: '/guru/bank-soal',
  'buat-kuis': '/guru/kuis/baru',
  'edit-kuis': '/guru/kuis/edit',
  'hapus-kuis': '/guru/kuis/hapus',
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
  'smartboard-host': '/arena/host',
}

export function resolvePageFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/login') return { page: 'login' }
  if (clean === '/' || clean === '/guru/bank-soal') return { page: 'dashboard' }
  if (clean === '/guru') return { page: 'beranda' }
  if (clean === '/guru/kuis/baru') return { page: 'buat-kuis' }
  if (clean === '/guru/kuis/edit') return { page: 'edit-kuis' }
  if (clean === '/guru/kuis/hapus') return { page: 'hapus-kuis' }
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
  if (clean === '/arena') return { page: 'smartboard', arenaScreen: 'login' }
  if (clean === '/arena/beranda') return { page: 'smartboard', arenaScreen: 'beranda' }
  if (clean.startsWith('/arena/')) return { page: 'smartboard', arenaScreen: 'host' }
  return { page: 'dashboard' }
}
