const closeModal = () => document.getElementById('modal')?.remove();
function openModal(html) {
  closeModal();
  document.body.insertAdjacentHTML('beforeend', `<dialog id="modal" class="modal modal-open"><div class="modal-box bg-white max-w-sm">
    <button class="btn btn-ghost btn-sm absolute right-2 top-2" aria-label="Close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>${html}</div></dialog>`);
}
const addSkill = type => openModal(`<h3 class="font-bold text-center mb-4">Add new skill</h3>
  <form class="space-y-3" onsubmit="event.preventDefault();act('skills',{type:this.type.value,name:this.skill.value,level:this.level.value});closeModal()">
  <div class="join w-full">${['teach', 'learn'].map(t => `<input type="radio" name="type" value="${t}" class="join-item btn btn-sm w-1/2" aria-label="${t === 'teach' ? 'Teaching skill' : 'Learning skill'}" ${t === type ? 'checked' : ''}>`).join('')}</div>
  <input name="skill" class="input input-bordered w-full" placeholder="Skill name" required>
  <div class="flex gap-3 text-sm">${['Beginner', 'Intermediate', 'Advanced'].map((l, i) => `<label class="flex items-center gap-1"><input type="radio" name="level" value="${l}" class="radio radio-xs" ${i ? '' : 'checked'}>${l}</label>`).join('')}</div>
  <button class="${btn} w-full">Add skill</button></form>`);
const editSkill = id => openModal(`<h3 class="font-bold text-center mb-4">Edit skill</h3>
  <form class="space-y-3" onsubmit="event.preventDefault();act('skills/${id}',{name:this.skill.value},'PUT');closeModal()">
  <input name="skill" class="input input-bordered w-full" value="${esc(D.skills.find(s => s.id === id).name)}" required><button class="${btn} w-full">Save changes</button></form>`);
const deleteSkill = id => openModal(`<h3 class="font-bold text-center">Delete skill</h3>
  <p class="text-center text-sm my-4">Are you sure you want to delete ${esc(D.skills.find(s => s.id === id).name)}?</p>
  <div class="flex justify-center gap-3"><button class="btn btn-sm btn-outline" onclick="closeModal()">Cancel</button>
  <button class="btn btn-sm btn-outline btn-error" onclick="act('skills/${id}',null,'DELETE');closeModal()">Delete</button></div>`);

Object.assign(pages, {
  skills() {
    const box = (type, title) => `<div class="${card}"><h2 class="font-bold mb-3">${title}</h2>
      ${D.skills.filter(s => s.type === type).map(s => `<span class="inline-block mr-3 mb-2">${chip(s)}<button class="btn btn-ghost btn-xs" aria-label="Edit" onclick="editSkill(${s.id})"><i class="fa-solid fa-pen"></i></button><button class="btn btn-ghost btn-xs" aria-label="Delete" onclick="deleteSkill(${s.id})"><i class="fa-solid fa-trash"></i></button></span>`).join('')}
      <div class="mt-4"><button class="btn btn-sm border-0 bg-indigo-100 text-indigo-700" onclick="addSkill('${type}')"><i class="fa-solid fa-plus"></i>Add skill</button></div></div>`;
    return `${sub('Manage what you teach and learn.')}${grid([box('teach', 'I can teach'), box('learn', 'I want to learn')])}<a class="${btn} mt-5" href="#find">See skill matches</a>`;
  }
});