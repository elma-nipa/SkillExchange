Object.assign(pages, {
  profile() {
    const u = D.others.find(o => o.id === viewId) || D.user, mine = u === D.user;
    const p = D.profiles.find(x => x.user_id === u.id) || {};
    const skills = mine ? D.skills : u.skills;
    return `<div class="${card} mb-4">${avatar(u.name)}<h2 class="font-bold text-lg mt-2">${esc(u.name)}</h2><p>${esc(u.university)} ${esc(u.department)}</p>
      <p><i class="fa-solid fa-star text-yellow-500"></i> ${rating(u.id)}</p><p class="my-2">${esc(p.about)}</p>
      ${['github', 'blog', 'video'].filter(k => p[k]).map(k => `<a class="btn btn-sm mr-2" target="_blank" rel="noopener" href="${esc(p[k])}">${k}</a>`).join('')}
      <p class="mt-2 text-sm">Availability: ${esc(p.availability || 'Not set')}</p><div class="mt-2">${skills.map(chip).join(' ')}</div></div>
      ${mine ? `<form class="${card} space-y-2" onsubmit="return send('profile',this)"><h2 class="font-bold">Edit profile</h2>${input('about', 'About me', p.about)}${input('github', 'GitHub link', p.github, 'url')}${input('blog', 'Blog link', p.blog, 'url')}${input('video', 'Teaching video link', p.video, 'url')}${input('availability', 'Availability', p.availability)}<button class="${btn}">Save profile</button></form>` : ''}`;
  }
});