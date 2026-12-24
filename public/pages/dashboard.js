Object.assign(pages, {
  dashboard() {
    const pending = D.requests.filter(r => r.status === 'pending' && r.receiver_id === D.user.id);
    const upcoming = D.sessions.filter(s => s.status === 'upcoming');
    const best = D.others.filter(o => match(o) > 0).sort((a, b) => match(b) - match(a));
    const stat = (n, label) => `<div class="${card}"><b class="text-2xl">${n}</b><p class="text-xs opacity-60">${label}</p></div>`;
    return `${sub(`You have ${pending.length} pending requests and ${upcoming.length} upcoming sessions`)}
      <input id="q" class="input w-full max-w-sm mb-4" placeholder="Search skills or students" oninput="filterCards()">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">${stat(rating(D.user.id), 'Your rating')}${stat(D.sessions.filter(s => s.status === 'completed').length, 'Sessions done')}${stat(pending.length, 'Pending requests')}${stat(D.skills.length, 'Skills listed')}</div>
      <div class="grid lg:grid-cols-3 gap-6"><div class="lg:col-span-2 space-y-4"><h2 class="font-bold">Recommended matches</h2>${best.map(person).join('') || empty('Add skills in My skills to see matches.')}</div>
      <div class="space-y-4"><div class="${card}"><h2 class="font-bold mb-2">Pending requests</h2>${pending.map(r => `<a href="#requests" class="block border-t py-2 text-sm"><b>${esc(r.sender)}</b> <span class="badge badge-warning">Pending</span><br>${esc(r.offer)} ↔ ${esc(r.want)}</a>`).join('') || empty('No pending requests.')}</div>
      <div class="${card}"><h2 class="font-bold mb-2">Upcoming sessions</h2>${upcoming.map(s => `<a href="#sessions" class="block border-t py-2 text-sm"><b>${esc(s.want)} ↔ ${esc(s.offer)}</b><br>${esc(s.starts_at || 'Time not set')} ${esc(s.place)}</a>`).join('') || empty('No upcoming sessions.')}</div></div></div>`;
  }
});