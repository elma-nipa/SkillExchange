Object.assign(pages, {
  sessions() {
    return `${sub('Your upcoming and past learning sessions')}<div class="space-y-3">${D.sessions.map(s => `<div class="${card}"><div class="flex items-center gap-3">${avatar(s.partner)}<div class="flex-1"><b>${esc(s.want)} ↔ ${esc(s.offer)}</b>
      <p class="text-xs opacity-60">with ${esc(s.partner)}<br>${esc(s.starts_at || 'Time not set')} ${esc(s.place)}</p></div><span class="badge">${s.status}</span></div>
      ${s.status === 'upcoming' ? `<form class="flex flex-wrap gap-2 mt-3" onsubmit="event.preventDefault();act('sessions/${s.id}',{starts_at:this.at.value,place:this.place.value})">
      <input name="at" type="datetime-local" class="input input-bordered input-sm" required><input name="place" class="input input-bordered input-sm" placeholder="Online or place"><button class="${btn}">Reschedule</button>
      <button type="button" class="btn btn-sm" onclick="act('sessions/${s.id}',{status:'completed'})">Mark completed</button>
      <button type="button" class="btn btn-sm btn-outline btn-error" onclick="act('sessions/${s.id}',{status:'cancelled'})">Cancel</button></form>` : ''}
      ${s.status === 'completed' ? `<a class="${btn} mt-3" href="#reviews">Give review</a>` : ''}</div>`).join('') || empty('Accepted requests appear here.')}</div>`;
  }
});