/** Só http(s): um link cadastrado como "javascript:..." nunca vira algo clicável. */
export function safeUrl(url: string): URL | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed : null;
  } catch {
    return null;
  }
}

/** "Google Drive" -> "GD", "jira" -> "JI": as iniciais do bloco de cada plataforma. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] ?? "?").slice(0, 2).toUpperCase();
}

export function openInNewTab(url: URL) {
  window.open(url.href, "_blank", "noopener,noreferrer");
}
