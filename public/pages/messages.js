 let chatWith;
const thread = () => D.messages.filter(m => m.sender_id === chatWith || m.receiver_id === chatWith)
  .map(m => `<div class="chat ${m.sender_id === D.user.id ? 'chat-end' : 'chat-start'}"><div class="chat-bubble">${esc(m.body)}</div></div>`).join('');
Object.assign(pages, {
  messages() {
    const ids = new Set(D.requests.filter(r => r.status === 'accepted').map(r => r.sender_id === D.user.id ? r.receiver_id : r.sender_id));
    const people = D.others.filter(o => ids.has(o.id));
    if (!people.length) return 'Accept a request to start chatting.';
    if (!ids.has(chatWith)) chatWith = people[0].id;
    return `<div class="${card} md:flex gap-4"><div class="md:w-48">${people.map(o => `<button class="btn btn-ghost w-full justify-start ${o.id === chatWith ? 'btn-active' : ''}" onclick="chatWith=${o.id};render()">${esc(o.name)}</button>`).join('')}</div>
      <div class="flex-1"><div id="thread" class="h-80 overflow-y-auto">${thread()}</div>
      <form class="flex gap-2 mt-2" onsubmit="return send('messages',this,{to:${chatWith}})"><input name="body" class="input input-bordered flex-1" placeholder="Type a message" required><button class="${btn}"><i class="fa-solid fa-paper-plane"></i>Send</button></form></div></div>`;
  }
});
setInterval(async () => {
  const box = document.getElementById('thread');
  if (!box) return;
  D.messages = (await api('extra')).messages;
  box.innerHTML = thread();
}, 5000);