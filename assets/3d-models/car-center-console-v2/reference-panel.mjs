const el=id=>document.getElementById(id);
const views={iso:['three-quarter','Angle'],top:['overhead','Top'],side:['side','Side'],bottom:['underside','Underside']};
const dialog=el('referenceDialog'),trigger=el('refToggle'),sourceButton=el('openSources'),select=el('referenceViewSelect'),body=el('refBody');
let activeView='iso',activeTab='sources',opener=trigger;
function imageURL(name){return new URL('../../../3d-references/car-center-console/'+views[name][0]+'.webp',location.href).href}
function showIllustration(name){if(!views[name])return;select.value=name;el('dialogReference').src=imageURL(name);el('dialogReference').alt='Generated inferred '+views[name][1].toLowerCase()+' illustration of console'}
export function setReferenceView(name){if(!views[name])return;activeView=name;el('reference').src=imageURL(name);el('refLabel').textContent='Inferred view · '+views[name][1];if(dialog.open&&activeTab==='inferred')showIllustration(name)}
function switchTab(name){if(name!=='sources'&&name!=='inferred')return;activeTab=name;el('sourcePanel').hidden=name!=='sources';el('inferredPanel').hidden=name!=='inferred';for(const button of document.querySelectorAll('[data-ref-tab]')){const selected=button.dataset.refTab===name;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1}body.scrollTop=0;if(name==='inferred')showIllustration(activeView)}
function openReferences(button){opener=button||trigger;switchTab('sources');if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}trigger.setAttribute('aria-expanded','true');el('closeRef').focus()}
function closeReferences(){if(typeof dialog.close==='function'&&dialog.open)dialog.close();else{dialog.removeAttribute('open');finishClose()}}
function finishClose(){trigger.setAttribute('aria-expanded','false');opener?.focus()}
trigger.addEventListener('click',()=>openReferences(trigger));sourceButton.addEventListener('click',()=>openReferences(sourceButton));el('closeRef').addEventListener('click',closeReferences);
dialog.addEventListener('close',finishClose);dialog.addEventListener('cancel',event=>{event.preventDefault();closeReferences()});
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeReferences()}});
for(const button of document.querySelectorAll('[data-ref-tab]')){button.addEventListener('click',()=>switchTab(button.dataset.refTab));button.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'||event.key==='Home'||event.key==='End'){event.preventDefault();const name=event.key==='Home'?'sources':event.key==='End'?'inferred':activeTab==='sources'?'inferred':'sources';switchTab(name);el(name==='sources'?'sourcesTab':'inferredTab').focus()}})}
select.addEventListener('change',()=>showIllustration(select.value));setReferenceView('iso');
