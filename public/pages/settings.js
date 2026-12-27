const theme = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
try { theme(localStorage.getItem('theme') || 'light'); } catch {}
Object.assign(pages, {
  settings() {
    return `<form class="${card} max-w-lg space-y-3" onsubmit="return send('account',this)">${input('name', 'Name', D.user.name)}<p class="text-sm">Email: ${esc(D.account.email)}</p>${input('password', 'New password (leave empty to keep)', '', 'password')}<button class="${btn}">Save changes</button></form>
      <div class="${card} max-w-lg mt-4">Theme <button class="btn btn-sm" onclick="theme('light')"><i class="fa-solid fa-sun"></i>Light</button> <button class="btn btn-sm" onclick="theme('dark')"><i class="fa-solid fa-moon"></i>Dark</button></div>`;
  }
});