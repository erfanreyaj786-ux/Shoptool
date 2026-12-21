import type {ToolSettings} from '../types/upi';

const KEYS = {
  SETTINGS: 'payqr_tool_settings_v1',
  LEGACY_PROFILE: 'payqr_profile_v1',
  THEME: 'payqr_theme_v1',
} as const;

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageBackend | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createEmptyToolSettings(): ToolSettings {
  return {
    upiId: '',
    updatedAt: '',
  };
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadToolSettings(
  storage: StorageBackend | null = getDefaultStorage()
): ToolSettings {
  if (!storage) {
    return createEmptyToolSettings();
  }

  const saved = safeParse<Partial<ToolSettings>>(storage.getItem(KEYS.SETTINGS));
  if (saved && typeof saved.upiId === 'string' && saved.upiId.trim()) {
    return {
      upiId: saved.upiId.trim().toLowerCase(),
      updatedAt: typeof saved.updatedAt === 'string' ? saved.updatedAt : '',
    };
  }

  // Migrate saved UPI ID only from legacy profile storage (ignore fake/demo names).
  const legacy = safeParse<{upiId?: string; isDemoProfile?: boolean; updatedAt?: string}>(
    storage.getItem(KEYS.LEGACY_PROFILE)
  );
  if (legacy && !legacy.isDemoProfile && typeof legacy.upiId === 'string' && legacy.upiId.trim()) {
    const migrated: ToolSettings = {
      upiId: legacy.upiId.trim().toLowerCase(),
      updatedAt: legacy.updatedAt || '',
    };
    storage.setItem(KEYS.SETTINGS, JSON.stringify(migrated));
    return migrated;
  }

  return createEmptyToolSettings();
}

export function saveToolSettings(
  settings: ToolSettings,
  storage: StorageBackend | null = getDefaultStorage()
): void {
  if (!storage) return;
  storage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export type ThemeMode = 'light' | 'dark';

export function loadTheme(storage: StorageBackend | null = getDefaultStorage()): ThemeMode {
  if (storage) {
    const saved = storage.getItem(KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(
  theme: ThemeMode,
  storage: StorageBackend | null = getDefaultStorage()
): void {
  if (storage) {
    storage.setItem(KEYS.THEME, theme);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}
