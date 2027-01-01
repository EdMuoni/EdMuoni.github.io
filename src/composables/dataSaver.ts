interface NetworkPreferences {
  connection?: { saveData?: boolean }
}

// Some browsers do not expose this setting; only an explicit true means data saver is on.
export function dataSaverEnabled(preferences: NetworkPreferences = navigator as Navigator & NetworkPreferences): boolean {
  return preferences.connection?.saveData === true
}
