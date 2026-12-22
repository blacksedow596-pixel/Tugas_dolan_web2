const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function keDate(teks) {
  if (!teks) return null
  const d = new Date(String(teks).replace(' ', 'T'))
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatTanggalWaktu(teks) {
  const d = keDate(teks)
  if (!d) return 'Belum dijadwalkan'
  const jam = `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()} · ${jam}`
}

export const labelStatus = {
  draf: 'Draf',
  terjadwal: 'Terjadwal',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  siap: 'Siap',
  draft: 'Draf',
  scheduled: 'Terjadwal',
  ongoing: 'Berlangsung',
  completed: 'Selesai',
}

export const labelTemplate = {
  speed_clash: 'Speed Clash',
  rebut_sawah: 'Rebut Sawah',
}

export const labelMode = {
  latihan: 'Latihan',
  arena: 'Arena',
}

export const namaTim = {
  A: 'Komering',
  B: 'Ogan',
  C: 'Lematang',
  D: 'Musi',
}

export const warnaTim = {
  A: '#E5484D', // merah (Komering)
  B: '#3E63DD', // biru (Ogan)
  C: '#30A46C', // hijau (Lematang)
  D: '#F5A524', // kuning (Musi)
}

export const warnaStatus = {
  draf: { latar: '#EEF0F3', teks: '#4B5563' },
  terjadwal: { latar: '#E6EEFF', teks: '#2A4BB8' },
  berlangsung: { latar: '#E3F6EC', teks: '#1D7A4C' },
  selesai: { latar: '#F1ECFB', teks: '#5B3FA8' },
  siap: { latar: '#E3F6EC', teks: '#1D7A4C' },
}
