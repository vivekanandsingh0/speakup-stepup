import './styles.css';
import { LANDING_LEVELS, LANDING_SITUATIONS } from './data';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, ch => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return map[ch] ?? ch;
  });
}

function renderLandingLists(): void {
  const situationsEl = document.getElementById('situations-list');
  if (situationsEl) {
    situationsEl.innerHTML = LANDING_SITUATIONS.map(
      s =>
        `<span style="background: #FFF6D6; border: 1px solid #EBD99A; border-radius: 8px; padding: 6px 10px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em">${escapeHtml(s)}</span>`
    ).join('');
  }

  const levelsEl = document.getElementById('levels-list');
  if (levelsEl) {
    levelsEl.innerHTML = LANDING_LEVELS.map(
      lv => `<div style="flex: 1 1 190px; min-width: 0; min-height: ${escapeHtml(lv.h)}; box-sizing: border-box; background: #FFFFFF; border-top: 8px solid ${escapeHtml(lv.color)}; border-radius: 12px; padding: 18px; display: flex; flex-direction: column; justify-content: flex-end; gap: 6px">
<span style="font-size: 13px; font-weight: 700; color: ${escapeHtml(lv.color)}">STEP ${lv.n}</span>
<span style="font-family: Poppins, sans-serif; font-size: 22px; font-weight: 700">${escapeHtml(lv.name)}</span>
<span style="font-size: 15px; font-style: italic; font-weight: 600; color: ${escapeHtml(lv.color)}">“${escapeHtml(lv.motto)}”</span>
<span style="font-size: 14px; line-height: 1.5; color: #4B4540">${escapeHtml(lv.detail)}</span>
</div>`
    ).join('');
  }
}

function initNavbar(): void {
  const toggle = document.getElementById('nav-toggle') as HTMLButtonElement | null;
  const drawer = document.getElementById('nav-drawer') as HTMLElement | null;
  if (!toggle || !drawer) return;

  const setOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open));
    drawer.hidden = !open;
    drawer.classList.toggle('open', open);
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1120 && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}

renderLandingLists();
initNavbar();
