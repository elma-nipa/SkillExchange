let tab = 'incoming';
Object.assign(pages, {
  requests() {
    const incoming = tab === 'incoming';
    const list = D.requests.filter(r => (incoming ? r.receiver_id : r.sender_id) === D.user.id);
    return `<div role="tablist" class="tabs tabs-bordered mb-4">${['incoming', 'sent'].map(t => `<button role="tab" class="tab ${t === tab ? 'tab-active text-indigo-700' : ''}" onclick="tab='${t}';render()">${t === 'incoming' ? 'Incoming requests' : 'Sent requests'}</button>`).join('')}</div>
      <div class="space-y-4">${list.map(r => `<div class="${card}"><div class="flex items-center gap-3">${avatar(incoming ? r.sender : r.receiver)}<b>${esc(incoming ? r.sender : r.receiver)}</b></div>
      <p class="text-sm my-3">Want to learn: <b>${esc(r.want)}</b><br>Offer to teach: <b>${esc(r.offer)}</b></p>
      ${incoming && r.status === 'pending' ? `<button class="btn btn-sm btn-success" onclick="act('requests/${r.id}',{status:'accepted'})">Accept</button> <button class="btn btn-sm btn-outline btn-error" onclick="act('requests/${r.id}',{status:'rejected'})">Reject</button>` : `<span class="badge">${r.status}</span>`}
      <a class="btn btn-sm btn-outline" href="#profile" onclick="viewId=${incoming ? r.sender_id : r.receiver_id}">View profile</a></div>`).join('') || empty('No requests yet.')}</div>`;
  }
});