// Разрешённые источники GIF. Tenor API закрыт Google 30.06.2026, но уже готовые
// ссылки media.tenor.com продолжают работать — их оставляем. Поиск идёт через GIPHY.
const HOSTS = /^(media\d*\.giphy\.com|i\.giphy\.com|giphy\.com|media\.tenor\.com|tenor\.com)$/i;

export function isAllowedGifUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

export function encodeGif(url: string): string {
  return `[[gif:${url.trim()}]]`;
}
