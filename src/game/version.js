// Version numbers like 0.1.0 or v1.2.3, for the "new version" check.

const parts = (v) => String(v).trim().replace(/^v/i, '').split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);

/** true when `latest` is a higher version than `current`. */
export function isNewer(latest, current) {
  const a = parts(latest);
  const b = parts(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

/**
 * Reads GitHub's "latest release" answer. Returns { version, url } when it
 * is newer than `current`, else null (also for drafts, pre-releases and junk).
 */
export function updateFrom(release, current) {
  if (!release || release.draft || release.prerelease || typeof release.tag_name !== 'string') return null;
  if (!isNewer(release.tag_name, current)) return null;
  const url = typeof release.html_url === 'string' && release.html_url.startsWith('https://github.com/') ? release.html_url : null;
  return url ? { version: release.tag_name.replace(/^v/i, ''), url } : null;
}
