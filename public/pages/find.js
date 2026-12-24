Object.assign(pages, {
  find() {
    return `${sub('Browse students across your university network')}
      <div class="${card} flex flex-wrap gap-3 mb-6"><input id="q" class="input input-bordered input-sm" placeholder="Search skills" oninput="filterCards()">
      <select id="level" class="select select-bordered select-sm" onchange="filterCards()"><option value="">Any level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
      ${grid(D.others.map(person), 'No other students yet.')}`;
  }
});