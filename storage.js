const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback } catch { return fallback }
}
export const getLibrary = () => read('cinelink:library', [])
export const saveLibrary = value => localStorage.setItem('cinelink:library', JSON.stringify(value))
export const getHistory = () => read('cinelink:history', {})
export const saveHistory = value => localStorage.setItem('cinelink:history', JSON.stringify(value))
export const getAddons = () => read('cinelink:addons', [])
export const saveAddons = value => localStorage.setItem('cinelink:addons', JSON.stringify(value))