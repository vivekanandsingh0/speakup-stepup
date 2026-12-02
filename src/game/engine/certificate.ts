import { LV } from '../data/levels';
import type { CertOpts, CertRequest, GameState } from '../types';
import { certNo, lvHist } from './storage';
import { $, esc, fmtDay, toast } from './utils';

export function certOpts(key: string, L: number, currentGame: GameState | null): CertOpts | null {
  const r = lvHist(currentGame).get(key);
  if (!r || !r.cleared[L]) return null;
  const x = r.cleared[L];
  return {
    L,
    key,
    n: LV[L].n,
    m: LV[L].m,
    c: LV[L].c,
    can: LV[L].can,
    name: r.name,
    date: fmtDay(x.day),
    no: certNo(key, L),
    stats: `Cleared with an average of ${x.avg} out of 10 over 20 turns at this step`
  };
}

export function drawCert(cv: HTMLCanvasElement, o: CertOpts): void {
  const s = cv.width / 1123;
  const x = cv.getContext('2d');
  if (!x) return;
  x.setTransform(s, 0, 0, s, 0, 0);
  const c = o.c;
  const F = (w: number, px: number, fam: string) => `${w} ${px}px ${fam}`;
  const LORA = 'Lora, Georgia, serif';
  const MON = 'Montserrat, Arial, sans-serif';
  const FIG = 'Nunito, Arial, sans-serif';
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 1123, 794);
  x.strokeStyle = c;
  x.lineWidth = 24;
  x.strokeRect(34, 34, 1123 - 68, 794 - 68);
  x.strokeStyle = '#f6c40c';
  x.lineWidth = 3;
  x.strokeRect(57.5, 57.5, 1123 - 115, 794 - 115);
  x.strokeStyle = '#e7dcc4';
  x.lineWidth = 1;
  x.strokeRect(64.5, 64.5, 1123 - 129, 794 - 129);
  x.fillStyle = '#7b4a14';
  x.font = F(800, 15, MON);
  x.textBaseline = 'middle';
  x.textAlign = 'left';
  try { x.letterSpacing = '2.4px'; } catch { /* unsupported in some browsers */ }
  x.fillText('SPEAK UP · STEP UP', 92, 96);
  try { x.letterSpacing = '0px'; } catch { /* ignore */ }
  {
    x.font = F(800, 15, MON);
    const tw = x.measureText('SPEAK UP · STEP UP').width + 18 * 2.4;
    x.fillStyle = '#4a4339';
    x.font = 'italic ' + F(400, 15, LORA);
    x.fillText('The Game of English Conversations', 92 + tw + 16, 96);
  }
  const rx = 175;
  const ry = 209;
  x.fillStyle = c;
  x.globalAlpha = 0.8;
  x.beginPath();
  x.moveTo(rx - 25, ry + 37);
  x.lineTo(rx - 45, ry + 115);
  x.lineTo(rx - 23, ry + 101);
  x.lineTo(rx - 11, ry + 121);
  x.lineTo(rx + 1, ry + 49);
  x.fill();
  x.beginPath();
  x.moveTo(rx + 25, ry + 37);
  x.lineTo(rx + 45, ry + 115);
  x.lineTo(rx + 23, ry + 101);
  x.lineTo(rx + 11, ry + 121);
  x.lineTo(rx - 1, ry + 49);
  x.fill();
  x.globalAlpha = 1;
  x.beginPath();
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24 - Math.PI / 2;
    const r = i % 2 ? 64 : 73;
    x.lineTo(rx + r * Math.cos(a), ry + r * Math.sin(a));
  }
  x.closePath();
  x.fill();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(rx, ry, 52, 0, 7);
  x.fill();
  x.strokeStyle = '#f6c40c';
  x.lineWidth = 4;
  x.beginPath();
  x.arc(rx, ry, 45, 0, 7);
  x.stroke();
  x.fillStyle = c;
  x.textAlign = 'center';
  x.font = F(800, 13, MON);
  x.fillText('STEP', rx, ry - 18);
  x.font = F(800, 48, MON);
  x.fillText(String(o.L), rx, ry + 16);
  x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#1d1a16';
  x.font = F(600, 40, LORA);
  x.fillText('Certificate of achievement', 296, 168);
  x.fillStyle = '#4a4339';
  x.font = F(400, 18, FIG);
  x.fillText('This is to certify that', 296, 206);
  x.fillStyle = '#1d1a16';
  x.font = F(600, 44, LORA);
  x.fillText(o.name, 296, 256, 726);
  x.fillRect(296, 270, 727, 2);
  x.fillStyle = '#4a4339';
  x.font = F(400, 18, FIG);
  {
    const p1 = `has climbed to Step ${o.L} in `;
    const p2 = 'Spoken English';
    const p3 = ' and earned the title';
    x.fillText(p1, 296, 302);
    let px = 296 + x.measureText(p1).width;
    x.fillStyle = '#1d1a16';
    x.font = F(800, 18, FIG);
    x.fillText(p2, px, 302);
    px += x.measureText(p2).width;
    x.fillStyle = '#4a4339';
    x.font = F(400, 18, FIG);
    x.fillText(p3, px, 302);
  }
  x.fillStyle = c;
  x.font = F(800, 54, MON);
  x.fillText(o.n.toUpperCase(), 296, 364, 727);
  x.fillStyle = '#1d1a16';
  x.font = 'italic ' + F(600, 30, LORA);
  x.fillText('“' + o.m + '”', 296, 410);
  x.fillStyle = '#1d1a16';
  x.font = F(400, 17, FIG);
  {
    const words = o.can.split(' ');
    let line = '';
    let y = 452;
    for (const w of words) {
      if (x.measureText(line + w).width > 650) {
        x.fillText(line.trim(), 296, y);
        line = '';
        y += 25;
      }
      line += w + ' ';
    }
    x.fillText(line.trim(), 296, y);
  }
  [
    ['Trainer', ''],
    ['Date', o.date],
    ['Institution', '']
  ].forEach(([lab, val], i) => {
    const x0 = 124 + i * (875 / 3);
    const w = 875 / 3 - 40;
    const cx = x0 + w / 2;
    x.textAlign = 'center';
    if (val) {
      x.fillStyle = '#1d1a16';
      x.font = F(600, 18, LORA);
      x.fillText(val, cx, 660);
    }
    x.fillStyle = '#1d1a16';
    x.fillRect(x0, 672, w, 1.5);
    x.fillStyle = '#4a4339';
    x.font = F(400, 13, FIG);
    x.fillText(lab, cx, 692);
  });
  x.fillStyle = '#8a8175';
  x.font = F(400, 12, FIG);
  x.textAlign = 'left';
  x.fillText(o.stats, 92, 720);
  x.textAlign = 'right';
  x.fillText('Certificate no. ' + o.no, 1031, 720);
}

export function pdfFromJpeg(bytes: Uint8Array, w: number, h: number): Blob {
  const enc = new TextEncoder();
  const parts: BlobPart[] = [];
  const offs: number[] = [];
  let off = 0;
  const push = (x: string | Uint8Array) => {
    const b = typeof x === 'string' ? enc.encode(x) : x;
    parts.push(b as BlobPart);
    off += b.length;
  };
  const obj = (n: number, f: () => void) => {
    offs[n] = off;
    push(`${n} 0 obj\n`);
    f();
    push('\nendobj\n');
  };
  push('%PDF-1.4\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>'));
  obj(4, () => {
    push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    push(bytes);
    push('\nendstream');
  });
  const cs = 'q 842 0 0 595 0 0 cm /Im0 Do Q';
  obj(5, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  const xref = off;
  push(
    'xref\n0 6\n0000000000 65535 f \n' +
      [1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('') +
      `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  );
  return new Blob(parts, { type: 'application/pdf' });
}

export function rCert(certNow: CertRequest | null, currentGame: GameState | null): void {
  let ov = document.getElementById('certov');
  const o = certNow ? certOpts(certNow.key, certNow.L, currentGame) : null;
  if (!o) {
    if (ov) ov.remove();
    return;
  }
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'certov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Certificate');
    document.body.appendChild(ov);
  }
  ov.innerHTML = `<div class="cbar"><b>${esc(o.name)}: ${o.n} certificate</b><button class="btn" data-act="cpdf">Save as PDF</button><button class="btn ghost" data-act="cpng">Save as picture</button><button class="btn ghost" data-act="cclose">Close</button></div><canvas id="certcv" width="2246" height="1588" aria-label="Certificate for ${esc(o.name)}, Step ${o.L}: ${o.n}"></canvas><p class="cnote">A4 landscape. Print it from the PDF, then the trainer and the institution sign it.</p>`;
  const cv = $<HTMLCanvasElement>('#certcv');
  if (!cv) return;
  const draw = () => drawCert(cv, o);
  draw();
  if (document.fonts && document.fonts.load) {
    Promise.all(['600 40px Lora', '800 38px Montserrat', '400 18px Nunito'].map(f => document.fonts.load(f).catch(() => {}))).then(draw);
  }
}

export function saveCert(kind: 'png' | 'pdf', certNow: CertRequest | null, currentGame: GameState | null): void {
  if (!certNow) return;
  const o = certOpts(certNow.key, certNow.L, currentGame);
  const cv = $<HTMLCanvasElement>('#certcv');
  if (!o || !cv) return;
  const base = `SpeakUp-Level${o.L}-${o.name.replace(/[^a-z0-9]+/gi, '-')}`;
  const deliver = (blob: Blob | null, fname: string) => {
    if (!blob) {
      toast('Could not create file. Long-press the certificate to save it.');
      return;
    }
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('Certificate saved');
    } catch {
      toast('Saving was blocked. Long-press the certificate to save it.');
    }
  };
  if (kind === 'png') {
    cv.toBlob(b => deliver(b, base + '.png'), 'image/png');
  } else {
    cv.toBlob(
      b => {
        if (!b) return deliver(null, base + '.pdf');
        b.arrayBuffer().then(buf => deliver(pdfFromJpeg(new Uint8Array(buf), cv.width, cv.height), base + '.pdf'));
      },
      'image/jpeg',
      0.92
    );
  }
}
