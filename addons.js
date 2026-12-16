export async function loadManifest(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Não foi possível carregar o manifesto (${response.status})`)
  const manifest = await response.json()
  if (!manifest.id || !manifest.name || !Array.isArray(manifest.catalogs)) throw new Error('Manifesto inválido: informe id, name e catalogs.')
  return { ...manifest, url, enabled: true }
}
export function itemsFromAddons(addons) {
  return addons.filter(a => a.enabled).flatMap(a => (a.catalogs || []).flatMap(c => c.items || []).map(item => ({
    ...item, sourceAddon: a.name, streams: item.streams || []
  })))
}