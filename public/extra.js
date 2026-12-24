let viewId;
const send = (url, form, more = {}) => { act(url, { ...Object.fromEntries(new FormData(form)), ...more }); return false; };
const input = (n, label, v = '', type = 'text') => `<label class="block text-sm">${label}<input name="${n}" type="${type}" value="${esc(v)}" class="input input-bordered w-full"></label>`;
delete titles.sessions;
Object.assign(titles, { messages: 'Messages', sessions: 'Sessions', reviews: 'Reviews', profile: 'Profile', settings: 'Settings' });