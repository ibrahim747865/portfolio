{
const $ = s => document.querySelector(s), root = document.documentElement;

// Language
const texts = [...document.querySelectorAll('[data-en]')];
texts.forEach(e => e.dataset.ar = e.textContent);
function setLang(l) {
  root.lang = l;
  root.dir = l === 'ar' ? 'rtl' : 'ltr';
  texts.forEach(e => e.textContent = e.dataset[l]);
  document.title = l === 'ar' ? 'إبراهيم خالد' : 'Ibrahim Khaled';
  $('#lang').textContent = l === 'ar' ? 'English' : 'العربية';
  $('#lang').lang = l === 'ar' ? 'en' : 'ar';
}
setLang(root.lang);
$('#lang').onclick = () => {
  const l = root.lang === 'ar' ? 'en' : 'ar';
  setLang(l);
  try { localStorage.setItem('lang', l) } catch {}
  const u = new URL(location);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', l); history.replaceState(null, '', u) }
};

// Request simulation: same log messages and status codes as todo-observability's app.py
$('#nodes').innerHTML = [['todo-app', 55, 105], ['Prometheus', 260, 45], ['Alloy', 210, 165], ['Loki', 315, 165], ['Grafana', 465, 105]]
  .map(([t, x, y]) => { const w = t === 'Prometheus' ? 116 : t.length < 6 ? 72 : 92;
    return `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="48"/><text x="${x}" y="${y + 6}">${t}</text>` }).join('');

let count = 0, ok = 0, bad = 0, run = 0;
const requests = [
  () => [200, 'INFO', 'listing todos', { count }],
  () => [201, 'INFO', 'todo created', { id: ++count }],
  () => [500, 'ERROR', 'simulated failure on /boom', {}],
];
function send(i) {
  const [status, level, message, extra] = requests[i]();
  status < 500 ? ok++ : bad++;
  $('#ok').textContent = ok;
  $('#bad').textContent = bad;
  const log = $('#log');
  log.append(JSON.stringify({ level, message, ...extra }) + '\n');
  while (log.childNodes.length > 50) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
}
function travel() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const id = ++run, start = performance.now(), dots = document.querySelectorAll('.dot'), paths = [$('#metrics'), $('#logs')];
  requestAnimationFrame(function step(now) {
    if (id !== run) return;
    const t = Math.max(0, Math.min((now - start) / 1400, 1));
    dots.forEach((d, i) => {
      const p = paths[i].getPointAtLength(paths[i].getTotalLength() * t);
      d.setAttribute('cx', p.x); d.setAttribute('cy', p.y);
      d.style.visibility = t < 1 ? 'visible' : 'hidden';
    });
    if (t < 1) requestAnimationFrame(step);
  });
}
document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { send(+b.dataset.r); travel() });
[1, 0, 2].forEach(send);
}
