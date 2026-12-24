Object.assign(pages, {
  reviews() {
    const done = D.sessions.filter(s => s.status === 'completed' && !D.reviews.some(v => v.session_id === s.id && v.reviewer_id === D.user.id));
    return done.map(s => `<form class="${card} max-w-lg space-y-3 mb-4" onsubmit="return send('reviews',this,{session_id:${s.id}})"><h2 class="font-bold">How was your session with ${esc(s.partner)}?</h2>
      <div class="rating">${[1, 2, 3, 4, 5].map(n => `<input type="radio" name="stars" value="${n}" class="mask mask-star-2 bg-yellow-400" aria-label="${n} stars" ${n === 5 ? 'checked' : ''}>`).join('')}</div>
      <textarea name="body" class="textarea textarea-bordered w-full" placeholder="Share your experience"></textarea><button class="${btn} w-full">Submit review</button></form>`).join('')
      + `<h2 class="font-bold my-3">Reviews about you</h2>${grid(D.reviews.filter(v => v.user_id === D.user.id).map(v => `<div class="${card}"><b>${esc(v.reviewer)}</b> <span class="text-yellow-500">${'<i class="fa-solid fa-star"></i>'.repeat(v.stars)}</span><p>${esc(v.body)}</p></div>`), 'No reviews yet.')}`;
  }
});