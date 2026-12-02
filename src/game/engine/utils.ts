export const $ = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, c => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return map[c] ?? c;
  });

export const rnd = (n: number): number => Math.floor(Math.random() * n);

export const shuffle = <T>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const pkey = (n: unknown): string =>
  String(n || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

export const localDay = (d: Date): string =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export const fmtDay = (d: string): string => {
  const x = new Date(String(d).slice(0, 10) + 'T00:00:00');
  return isNaN(x.getTime())
    ? String(d)
    : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const toast = (m: string): void => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = m;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
};
