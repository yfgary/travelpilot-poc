// Only the user-selected, cross-origin privacy player needs its own storage.
// Unknown providers, ordinary cards and same-site frames remain opaque.
export function frameSandbox(source: string | undefined, requested: boolean, appOrigin: string) {
  const restricted = 'allow-scripts allow-presentation'
  const provider = 'https://www.youtube-nocookie.com'
  if (!requested || !source || appOrigin === provider) return restricted
  if (!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[a-zA-Z0-9_-]{11}$/.test(source)) return restricted
  return restricted + ' allow-same-origin'
}
