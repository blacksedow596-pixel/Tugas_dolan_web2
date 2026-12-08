export const APP_SETTINGS_STORAGE_KEY = 'asalink_arena_settings_v1'

export const DEFAULT_APP_SETTINGS = {
  profile: {
    fullName: 'Nama Guru',
    email: 'guru@sekolah.sch.id',
    subject: 'Matematika',
    school: 'SMA Negeri 1 Nusantara',
    avatar: '',
  },
  smartboards: [],
  game: {
    defaultDuration: 30,
    defaultMode: 'latihan',
    showExplanation: true,
    soundEffects: true,
    shuffleAnswers: true,
  },
  security: {
    inactivityMinutes: 30,
    sessionReminder: false,
    weeklyEmail: false,
  },
}

export function loadAppSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(APP_SETTINGS_STORAGE_KEY) || 'null')
    if (!stored || typeof stored !== 'object') return DEFAULT_APP_SETTINGS

    return {
      ...DEFAULT_APP_SETTINGS,
      ...stored,
      profile: { ...DEFAULT_APP_SETTINGS.profile, ...stored.profile },
      smartboards: Array.isArray(stored.smartboards) ? stored.smartboards : [],
      game: { ...DEFAULT_APP_SETTINGS.game, ...stored.game },
      security: { ...DEFAULT_APP_SETTINGS.security, ...stored.security },
    }
  } catch {
    return DEFAULT_APP_SETTINGS
  }
}
