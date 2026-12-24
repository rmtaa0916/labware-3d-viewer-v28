import assert from 'node:assert/strict';
class E{
 constructor(id){this.id=id;this.listeners={};this.attrs={};this.hidden=false;this.open=false;this.dataset={};this.value='iso';this.scrollTop=0;this.children={};this.disabled=false;}
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
 emit(name,props={}){let event={target:this,preventDefault(){},...props};for(const fn of this.listeners[name]||[])fn(event)}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='open')this.open=true}
 removeAttribute(k){delete this.attrs[k];if(k==='open')this.open=false}
 getAttribute(k){return this.attrs[k]||''}
 querySelector(q){return this.children[q]}
 focus(){document.activeElement=this}
 showModal(){this.open=true}
 close(){this.open=false;this.emit('close')}
}
const ids=['referenceDialog','refToggle','openSources','referenceViewSelect','refBody','dialogReference','reference','refLabel','sourcePanel','inferredPanel','closeRef','sourcesTab','inferredTab','photoGallery','selectedReference','selectedPhoto','selectedTitle','selectedCaption','selectedSource','selectedUnavailable','refNoteDesktop','matchView','backToPhotos','showModelReference'];
const es=Object.fromEntries(ids.map(id=>[id,new E(id)]));
es.sourcesTab.dataset.refTab='sources';es.inferredTab.dataset.refTab='inferred';
const card=new E('card'),thumb=new E('thumb'),missing=new E('missing');card.children.img=thumb;card.children['.unavailable']=missing;card.dataset={image:'https://example.invalid/car.jpg',label:'2013 Sportivo X',caption:'Actual car photo',source:'https://example.invalid/car'};
globalThis.document={getElementById:id=>es[id],querySelectorAll:q=>q==='[data-ref-tab]'?[es.sourcesTab,es.inferredTab]:q==='[data-ref-photo]'?[card]:[],activeElement:null};
globalThis.location={href:'https://rmtaa0916.github.io/labware-3d-viewer-v28/assets/3d-models/car-center-console-v2/preview/'};
const {setReferenceView}=await import('./reference-panel.mjs');
assert.match(es.reference.src,/three-quarter\.webp$/);
es.refToggle.emit('click');assert.equal(thumb.src,'https://example.invalid/car.jpg');assert.equal(es.referenceDialog.open,true);assert.equal(es.sourcePanel.hidden,false);assert.equal(es.inferredPanel.hidden,true);assert.equal(es.refToggle.attrs['aria-expanded'],'true');
es.inferredTab.emit('click');assert.equal(es.sourcePanel.hidden,true);assert.equal(es.inferredPanel.hidden,false);assert.match(es.dialogReference.src,/three-quarter\.webp$/);
setReferenceView('top');assert.match(es.reference.src,/overhead\.webp$/);assert.match(es.dialogReference.src,/overhead\.webp$/);
es.referenceViewSelect.value='side';es.referenceViewSelect.emit('change');assert.match(es.dialogReference.src,/side\.webp$/);assert.match(es.reference.src,/overhead\.webp$/);
es.inferredTab.emit('keydown',{key:'ArrowLeft'});assert.equal(es.sourcePanel.hidden,false);assert.equal(document.activeElement,es.sourcesTab);
es.closeRef.emit('click');assert.equal(es.referenceDialog.open,false);assert.equal(es.refToggle.attrs['aria-expanded'],'false');assert.equal(document.activeElement,es.refToggle);
es.openSources.emit('click');assert.equal(es.referenceDialog.open,true);assert.equal(es.sourcePanel.hidden,false);
es.referenceDialog.emit('cancel');assert.equal(es.referenceDialog.open,false);assert.equal(document.activeElement,es.openSources);
es.refToggle.emit('click');card.emit('click');assert.equal(es.photoGallery.hidden,true);assert.equal(es.selectedReference.hidden,false);assert.equal(es.selectedPhoto.src,'https://example.invalid/car.jpg');assert.equal(es.selectedTitle.textContent,'2013 Sportivo X');assert.equal(es.selectedSource.href,'https://example.invalid/car');assert.equal(document.activeElement,es.backToPhotos);
es.backToPhotos.emit('click');assert.equal(es.photoGallery.hidden,false);assert.equal(es.selectedReference.hidden,true);assert.equal(document.activeElement,card);
card.emit('click');es.showModelReference.emit('click');assert.equal(es.referenceDialog.open,false);assert.equal(es.reference.src,'https://example.invalid/car.jpg');assert.equal(es.matchView.hidden,false);
setReferenceView('side');assert.equal(es.reference.src,'https://example.invalid/car.jpg');es.matchView.emit('click');assert.match(es.reference.src,/side\.webp$/);assert.equal(es.matchView.hidden,true);
es.refToggle.emit('click');card.emit('click');es.selectedPhoto.emit('error');assert.equal(es.selectedPhoto.hidden,true);assert.equal(es.selectedUnavailable.hidden,false);es.backToPhotos.emit('click');thumb.emit('error');assert.equal(card.disabled,true);assert.equal(missing.hidden,false);
console.log('REFERENCE_PANEL_PASS: default actual photo grid, enlarge, back, selected comparison, restore illustration, image unavailable, tabs, keyboard and focus');
