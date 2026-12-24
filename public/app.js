const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const initials = n => esc(n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase());
const btn = 'btn btn-sm border-0 bg-indigo-600 text-white hover:bg-indigo-700';
const card = 'bg-white rounded-xl p-5';
const logo = '<i class="fa-solid fa-right-left mr-2"></i>SkillExchange';
const avatar = n => `<div class="w-11 h-11 shrink-0 rounded-full bg-indigo-700 text-white grid place-items-center font-bold">${initials(n)}</div>`;
const chip = s => `<span class="badge border-0 ${s.type === 'teach' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}">${esc(s.name)}</span>`;
const sub = text => `<p class="text-sm opacity-60 -mt-4 mb-4">${text}</p>`;
const empty = text => `<p class="text-sm opacity-60">${text}</p>`;
const grid = (list, text) => `<div class="grid md:grid-cols-2 gap-4">${list.join('') || empty(text)}</div>`;
let D;

async function api(url, body, method = body ? 'POST' : 'GET') {
  const r = await fetch('/api/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw Object.assign(new Error(j.error), { status: r.status });
  return j;
}
const act = async (url, body, method) => { try { await api(url, body, method); render(); } catch (e) { alert(e.message); } };

const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const names = (list, type) => list.filter(s => s.type === type).map(s => s.name);
const rating = id => {
  const r = D.reviews.filter(v => v.user_id === id);
  return r.length ? (r.reduce((a, v) => a + v.stars, 0) / r.length).toFixed(1) : 'New';
};
const match = o => {
  const want = names(D.skills, 'learn'), teach = names(D.skills, 'teach'), wants = names(o.skills, 'learn');
  const a = want.filter(w => names(o.skills, 'teach').some(t => same(t, w))).length;
  const b = wants.filter(l => teach.some(t => same(t, l))).length;
  return Math.round(50 * a / (want.length || 1) + 50 * b / (wants.length || 1));
};
const filterCards = () => {
  const text = document.getElementById('q').value.toLowerCase();
  const level = document.getElementById('level')?.value || '';
  document.querySelectorAll('[data-card]').forEach(c =>
    c.hidden = !c.dataset.card.toLowerCase().includes(text) || !c.dataset.levels.includes(level));
};
const person = o => {
  const teach = o.skills.filter(s => s.type === 'teach');
  const pick = teach.find(s => names(D.skills, 'learn').some(w => same(w, s.name))) || teach[0];
  const sent = pick && D.requests.some(r => r.receiver_id === o.id && r.want === pick.name && r.status === 'pending');
  const chips = type => o.skills.filter(s => s.type === type).map(chip).join(' ') || '<span class="text-xs opacity-50">None yet</span>';
  return `<div class="${card}" data-card="${esc(o.name + ' ' + o.skills.map(s => s.name).join(' '))}" data-levels="${teach.map(s => s.level).join(' ')}">
    <div class="flex gap-3">${avatar(o.name)}<div class="flex-1"><b>${esc(o.name)}</b><p class="text-xs opacity-60">${esc(o.department)} ${esc(o.university)}</p></div>
    <span class="badge border-0 bg-green-100 text-green-700">${match(o)}%</span></div>
    <p class="text-xs opacity-60 mt-3 mb-1">Can teach</p>${chips('teach')}
    <p class="text-xs opacity-60 mt-2 mb-1">Wants to learn</p>${chips('learn')}
    <div class="flex flex-wrap items-center gap-2 border-t mt-3 pt-3">
    <span class="text-sm flex-1"><i class="fa-solid fa-star text-yellow-500"></i> ${rating(o.id)} ${pick ? pick.level : ''}</span>
    <a class="btn btn-sm btn-outline" href="#profile" onclick="viewId=${o.id}">View profile</a>
    ${pick ? `<button class="${btn}" ${sent ? 'disabled' : ''} onclick="act('requests',{skill_id:${pick.id}})">${sent ? 'Request sent' : 'Send request'}</button>` : ''}</div></div>`;
};

const pages = {};
const titles = { dashboard: 'Dashboard', find: 'Find Skills', skills: 'My Skills', requests: 'Requests', sessions: 'Sessions' };
const icons = { dashboard: 'house', find: 'magnifying-glass', skills: 'lightbulb', requests: 'user-plus', messages: 'comment', sessions: 'calendar-days', reviews: 'star-half-stroke', profile: 'circle-user', settings: 'gear' };

async function render() {
  const page = location.hash.slice(1) || 'dashboard';
  closeModal();
  if (page === 'login' || page === 'register') return auth(page === 'register');
  try { D = { ...await api('data'), ...await api('extra') }; }
  catch (e) { if (e.status === 401) location.hash = 'login'; else alert(e.message); return; }
  const key = pages[page] ? page : 'dashboard';
  $app.innerHTML = `<div class="md:flex"><aside class="bg-white md:w-56 md:min-h-screen p-3"><h1 class="font-bold p-2">${logo}</h1>
    <ul class="menu w-full">${Object.entries(titles).map(([k, t]) => `<li><a href="#${k}" onclick="viewId=null" class="${k === key ? 'active' : ''}"><i class="fa-solid fa-${icons[k]} w-5"></i>${t}</a></li>`).join('')}
    <li><a class="text-red-600" onclick="api('logout',{}).then(()=>location.hash='login')"><i class="fa-solid fa-right-from-bracket w-5"></i>Logout</a></li></ul></aside>
    <main class="flex-1 p-6"><h1 class="text-2xl font-bold mb-5">${key === 'dashboard' ? `Welcome back, ${esc(D.user.name)}!` : titles[key]}</h1>${pages[key]()}</main></div>`;
}
onhashchange = render;
addEventListener('DOMContentLoaded', render);