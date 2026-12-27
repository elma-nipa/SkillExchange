function auth(signup) {
  const field = (n, label, type = 'text') => `<label class="block text-sm">${label}<input name="${n}" type="${type}" class="input input-bordered w-full mt-1" ${['university', 'department'].includes(n) ? '' : 'required'}></label>`;
  $app.innerHTML = `<div class="max-w-sm mx-auto p-4 pt-12"><h1 class="text-2xl font-bold text-indigo-700 text-center mb-4">${logo}</h1>
  <form class="${card} space-y-3"><h2 class="text-xl font-bold">${signup ? 'Create your account' : 'Welcome back!'}</h2>
  <p class="text-sm opacity-60">${signup ? 'Share what you know. Learn what you want.' : 'Log in to keep exchanging skills.'}</p>
  ${signup ? field('name', 'User name') : ''}${field('email', 'Email', 'email')}
  ${signup ? field('university', 'University') + field('department', 'Department') : ''}${field('password', 'Password', 'password')}
  <button class="${btn} w-full">${signup ? 'Sign up' : 'Log in'}</button>
  <a class="link block text-center text-sm text-indigo-700" href="#${signup ? 'login' : 'register'}">${signup ? 'Back to login' : 'Create an account'}</a></form></div>`;
  $app.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    try { await api(signup ? 'register' : 'login', Object.fromEntries(new FormData(e.target))); location.hash = 'dashboard'; }
    catch (err) { alert(err.message); }
  };
}