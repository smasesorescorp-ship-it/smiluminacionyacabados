async function iniciar(){
const d=window.datos||await fetch('/contenido.json').then(r=>r.json()),m=d.negocio,pics=d.portadas.map(x=>x.imagen),captions=d.portadas.map(x=>x.nombre)
const $=s=>document.querySelector(s),dlg=$('dialog'),list=$('.list'),link='https://wa.me/'+m.principal+'?text=',arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
document.querySelectorAll('i').forEach(el=>el.innerHTML=arrow);
document.querySelectorAll('.chat').forEach(el=>el.href=link+encodeURIComponent('Hola, SM. Quisiera solicitar una cotización.'));
$('#logo').src=m.imagen;$('#menu').onclick=()=>$('nav').classList.toggle('open');$('nav').onclick=()=>$('nav').classList.remove('open');
let n=0,keys,pos,cat,scrollYList=0;
$('.line').innerHTML=captions.map((c,j)=>'<button aria-label="' + (j+1) + '" onclick="slide('+j+')"></button>').join('');
function slide(i,relative){if(relative)i+=n;n=(i+3)%3;$('#scene').src=pics[n];$('#num').textContent='0'+(n+1);$('#caption').textContent=captions[n];[...$('.line').children].forEach((el,j)=>el.classList.toggle('on',j===n))}
slide(0);window.slide=slide
document.title=m.marca
$('#logo').alt=m.marca
$('.hero .tag').textContent=m.marca
$('h1').firstChild.textContent=m.titulo
$('h1 em').textContent=m.destacado
$('.hero p').textContent=m.descripcion
document.querySelectorAll('.waNumbers a,#wa').forEach((a,i)=>{
let t=i===1?m.secundario:m.principal
a.href='https://wa.me/'+t+'?text=Hola%2C%20quisiera%20una%20cotización'
a.ariaLabel='WhatsApp +'+t
if(a.querySelector('span'))a.querySelector('span').textContent='+'+t.replace(/^(..)(...)(...)(...)$/,'$1 $2 $3 $4')
})
const mail='mailto:'+m.correo+'?subject=Solicitud%20de%20cotización&body='
document.querySelectorAll('footer a[href^="mailto"]').forEach(a=>a.href=mail+encodeURIComponent('Hola, quisiera una cotización.'))
$('footer .email span').textContent=m.correo
const add=(p,t,v)=>{let e=document.createElement(t);p.append(e);if(v!=null)e.textContent=v;return e}
const types=['Todo','Spots','Downlights','Decorativa','Recargables','Con sensor','Catálogo general']
for(let c of d.categorias){
let b=add($('.grid'),'button');b.className='tile';add(b,'img').src=c.imagen
add(b,'strong',c.nombre).insertAdjacentHTML('beforeend',arrow)
if(c.id==='2'){let count=d.productos.filter(x=>x.visible&&x.categoria==='2').length;if(count)add(b,'span',count+' productos LED').className='ledCount'}
b.onclick=()=>showCat(c.id)
}
const filters=$('#filters'),detail=$('#detail')
function quote(s){
let q='Hola, quisiera cotizar '+s+'.'
$('#quote').href=link+encodeURIComponent(q)
$('#mailQuote').href=mail+encodeURIComponent(q+'\nCantidad: \nDistrito de entrega: ')
}
function back(){
detail.hidden=true;list.style.display='grid';filters.hidden=cat.id!=='2';$('#title').textContent=cat.nombre;$('#return').hidden=true;quote(cat.nombre);dlg.scrollTop=scrollYList
}
$('#return').onclick=window.backList=back
dlg.onclose=()=>document.body.style.overflow=''
window.showCat=function(id,t=0){
cat=d.categorias.find(c=>c.id===id)
keys=[...d.productos.filter(x=>(id==='7'||id===x.categoria)&&(!t||t!==6&&t===x.tipo)),...d.catalogos.filter(x=>(!t||t===6)&&(id==='7'||x.categorias.includes(id)))].filter(x=>x.visible)
filters.replaceChildren();types.forEach((s,i)=>{let b=add(filters,'button',s);b.setAttribute('aria-pressed',i===t);b.onclick=()=>showCat(id,i)})
list.replaceChildren()
if(!keys.length)add(list,'p','Próximamente más novedades.')
keys.forEach((x,i)=>{
let b=add(list,'button'),img=add(b,'img');img.loading='lazy';img.src=x.imagen;img.alt=x.nombre
if(x.categoria){b.className='ledCard';add(b,'strong',x.nombre);add(b,'span',info(x))}
else add(b,'small',x.nombre)
b.onclick=()=>{scrollYList=dlg.scrollTop;openPage(i)}
})
if(!dlg.open)dlg.showModal()
document.body.style.overflow='hidden';scrollYList=0;back()
}
function info(x){return [x.descripcion,x.precio?'S/ '+x.precio:''].filter(Boolean).join(' · ')}
window.openPage=function(i){
pos=(i+keys.length)%keys.length;let x=keys[pos]
list.style.display='none';filters.hidden=true;detail.hidden=false;$('#return').hidden=false
let img=$('#detail img');img.src=x.imagen;img.alt=x.nombre;img.className=''
$('#title').textContent=x.nombre;$('#detail small').textContent=[info(x),(pos+1)+' / '+keys.length].filter(Boolean).join(' · ')
quote(x.nombre+' '+info(x));dlg.scrollTop=0
}
dlg.onkeydown=e=>{if(!detail.hidden&&['ArrowRight','ArrowLeft'].includes(e.key))openPage(pos+(e.key==='ArrowRight'?1:-1))}
}
iniciar().catch(()=>alert('No se pudo cargar el catálogo. Actualiza la página.'))
