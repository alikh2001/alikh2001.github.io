'use strict';
/* The resume on a screen of light: the paper lies down, and three panes stand up out of it.
   The text is in index.html. Without this script every button simply opens the PDF. */
(() => {
const box = document.getElementById('cv'); if (!box?.showModal) return;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, room = box.querySelector('.cv-room'), rig = box.querySelector('.cv-rig'), panes = [...box.querySelectorAll('.pane')], base = box.querySelector('.cv-base'), beam = box.querySelector('.cv-beam');
const EASE = 'cubic-bezier(.2,.85,.2,1)', FLAT = 'translate(0px, 0px) scale(1) perspective(700px) rotateX(80deg)'; let closing = false;

/* Where the paper on the page lies, seen from its place under the screen */
function from(el) {
  const r = el?.getBoundingClientRect(); if (!r || r.bottom < 0 || r.top > innerHeight) return 'translate(0px, 90px) scale(.6) perspective(700px) rotateX(80deg)';
  return `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.bottom - innerHeight + parseFloat(getComputedStyle(base).bottom)}px) scale(${r.width / base.offsetWidth}) perspective(700px) rotateX(0deg)`;
}
function open(el) {
  if (box.open) return; const paper = el?.closest('.cv-part')?.querySelector('.cv-paper');
  history.pushState({ cv: 1 }, ''); box.showModal(); room.scrollTop = 0; if (still) return;
  const start = from(paper);
  box.animate([{ backgroundColor: '#070b2000' }, { backgroundColor: '#070b20' }], { duration: 300 });
  base.animate([{ transform: start, opacity: 1 }, { transform: FLAT, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
  beam.animate([{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 420, easing: EASE, fill: 'backwards' });
  panes.forEach((pane, i) => {
    const delay = 560 + [90, 0, 90][i];
    pane.animate([{ clipPath: 'inset(99.6% 46% 0 46% round 16px)', opacity: 1 }, { clipPath: 'inset(99.6% 0 0 0 round 16px)', opacity: 1, offset: .32 }, { clipPath: 'inset(0 0 0 0 round 16px)', opacity: 1 }], { duration: 640, delay, easing: EASE, fill: 'backwards' });
    [...pane.children].forEach((kid, n) => kid.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: delay + 300 + n * 45, easing: EASE, fill: 'backwards' }));
  });
}
function shut(back = true) {
  if (!box.open || closing) return; closing = true;
  const end = () => { closing = false; box.close(); if (back && history.state?.cv) history.back(); };
  if (still) return end();
  panes.forEach((pane) => pane.animate([{ clipPath: 'inset(0 0 0 0 round 16px)' }, { clipPath: 'inset(99.6% 0 0 0 round 16px)' }], { duration: 260, easing: 'cubic-bezier(.6,0,.8,.3)', fill: 'forwards' }).finished.then((a) => setTimeout(() => a.cancel(), 200), () => {}));
  box.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 400 }).finished.then(end, end);
}
box.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
box.querySelector('[data-shut]').addEventListener('click', () => shut());
addEventListener('popstate', () => { if (!history.state?.cv) shut(false); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-cv]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); open(a); });

/* Each skill is its own word, so that a project can light up what it was made with */
const skills = [...box.querySelectorAll('.cv-skills dd')].flatMap((dd) => { const words = dd.textContent.split(', ').map((text) => Object.assign(document.createElement('span'), { textContent: text })); dd.replaceChildren(...words.flatMap((w, i) => (i ? [', ', w] : [w]))); return words; });
box.querySelectorAll('.cv-item[data-case]').forEach((item) => {
  const made = item.querySelector('.cv-tech').textContent.split(', '), light = (on) => { skills.forEach((s) => s.classList.toggle('lit', on && made.includes(s.textContent))); box.classList.toggle('some', on); };
  if (window.cases) { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'line', textContent: 'See details' }); b.setAttribute('aria-label', `See details of ${item.querySelector('h4').textContent}`); b.addEventListener('click', () => window.cases.open(+item.dataset.case, item)); item.append(b); }
  item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(true); }); item.addEventListener('pointerleave', () => light(false)); item.addEventListener('focusin', () => light(true)); item.addEventListener('focusout', () => light(false));
});

/* The screen turns a little with the mouse, and so does the paper on the page */
if (!still) {
  box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; rig.style.setProperty('--ry', `${(e.clientX / innerWidth - .5) * 3}deg`); rig.style.setProperty('--rx', `${(.5 - e.clientY / innerHeight) * 2}deg`); });
  const part = document.querySelector('.cv-part'), sheet = part.querySelector('.cv-paper'), img = sheet.querySelector('img');
  part.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = sheet.getBoundingClientRect(); img.style.setProperty('--ry', `${Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.6)) * 14}deg`); img.style.setProperty('--rx', `${Math.max(-1, Math.min(1, (r.top + r.height / 2 - e.clientY) / innerHeight)) * 12}deg`); });
  new IntersectionObserver(([e], self) => { if (e.isIntersecting) { part.classList.add('in'); self.disconnect(); } }, { threshold: .25 }).observe(part);
}
window.cv = { open, shut, state: () => box.open };
})();
