const $=q=>document.querySelector(q)
const btn=(id,text,cls='')=>`<button type="button" data-do="${id}" class="${cls}">${text}</button>`
const wordPic=n=>`<span class="wordpic" style="background-image:url(${ASSET['w'+(n>>6)]});background-position:${n%8*100/7}% ${((n>>3)%8)*100/7}%"></span>`
const speaker='<svg class="speaker" aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M2 11h6l8-7v24l-8-7H2z"/><path stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round" d="M21 10q5 6 0 12m4-17q10 11 0 22"/></svg>'
const term=d=>d.word.slice(0,d.target_index)+'<strong>'+d.hanzi+'</strong>'+d.word.slice(d.target_index+1)
module.exports={$,btn,wordPic,speaker,term}
