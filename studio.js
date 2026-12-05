(()=>{
 const section=document.querySelector('.frontispiece'),stage=document.querySelector('.studio'),name=stage.querySelector('.nameplate');
 const ceramic=stage.querySelector('.ceramic'),game=stage.querySelector('.squishy'),photo=stage.querySelector('.exhibit-frame');
 const menu=stage.querySelector('.feature-menu'),cap=stage.querySelector('.film-caption'),nav=document.querySelector('.site-head');
 const skip=stage.querySelector('.to-gallery'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const uikea=stage.querySelector('.uikea-print');
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,p)=>a+(b-a)*p;
 const phase=(p,a,b)=>smooth((p-a)/(b-a));
 let pending=false;
 function place(el,x,y,w,h){Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
 function print(el,x,y,w,h,angle,tilt){
  place(el,0,0,w,h);el.style.transform='translate3d('+x+'px,'+y+'px,0) perspective(1150px) rotateY('+tilt+'deg) rotateZ('+angle+'deg)';
 }
 function setAccess(el,ready){el.inert=!ready;el.style.pointerEvents=ready?'':'none'}
 let previewAttempted=false;
 function updatePlayback(landed){
  if(!landed||clipButton.hidden){
   previewAttempted=false;
   if(!clip.hidden)showStill();
   return;
  }
  if(!clip.hidden||demolitionStoppedByUser||previewAttempted||clip.error||document.hidden)return;
  const box=photo.getBoundingClientRect();
  const visible=Math.min(box.bottom,innerHeight)-Math.max(box.top,nav.offsetHeight);
  if(visible<box.height*.5)return;
  previewAttempted=true;
  playDemolition();
 }
 function draw(){
  pending=false;
  if(reduce.matches){
   [name,stage,photo,menu,cap,ceramic,game,uikea].forEach(el=>{el.removeAttribute('style');el.inert=false});return
  }
  const w=stage.clientWidth,h=stage.clientHeight,small=w<=720;
  const p=clamp((nav.offsetHeight-section.getBoundingClientRect().top)/(section.offsetHeight-h));
  const edge=parseFloat(getComputedStyle(document.querySelector('.hero-wrap')).paddingLeft);
  const leave=phase(p,.045,.31),pass=phase(p,.06,.51),open=phase(p,.20,.57),land=phase(p,.60,.98);
  const endW=small?w-2*edge:w*.71-edge*1.5;
  const menuH=small?menu.offsetHeight:0,captionH=small?45:39;
  const endH=Math.min(endW*600/1040,h*(small?.52:.80));
  const top=Math.max(12,(h-endH-captionH-menuH)*.5);
  const startW=w*(small?.75:.445),startH=startW*.6,startX=w*(small?.23:.535),startY=h*(small?.44:.105);
  // The featured print becomes a full-bleed photograph, then exposes the gallery beside it.
  const x=mix(mix(startX,0,open),edge,land),y=mix(mix(startY,0,open),top,land);
  const width=mix(mix(startW,w,open),endW,land),height=mix(mix(startH,h,open),endH,land);
  place(photo,x,y,width,height);
  photo.style.setProperty('--paper-amount',String(1-open));
  photo.style.transform='perspective(1400px) rotateY('+(-15*(1-open))+'deg) rotateZ('+(5*(1-open))+'deg)';
  photo.style.boxShadow=open<.999?'0 10px 25px #1b2b252a':'none';
  const u=phase(p,0,.30),v=phase(p,.20,.53);
  const cw=w*(small?.57:.265),gw=w*(small?.66:.345);
  print(ceramic,w*mix(small?.33:.42,1.11,u),h*mix(small?.60:.47,-.22,u),cw*(1+.60*u),cw*(small?1.0:1.05)*(1+.60*u),-9-12*u,-16+18*u);
  print(game,w*mix(small?.08:.55,-.98,v)-w*.10*u,h*mix(small?.50:.30,-.35,v)+h*.07*u,gw*(1+.13*u+.85*v),gw*.70*(1+.13*u+.85*v),5-9*u-12*v,-12+10*v);
  const uikeaExit=phase(p,.055,.36);
  uikea.style.setProperty('--exit',String(uikeaExit));
  for(const [el,gone] of [[ceramic,u>=1],[game,v>=1],[uikea,uikeaExit>=1]])el.style.visibility=gone?'hidden':'visible';
  name.style.opacity=String(1-leave);name.style.transform='translateY('+(-h*.12*leave)+'px)';name.style.visibility=leave>=1?'hidden':'visible';setAccess(skip,leave<.95);
  const emerge=phase(p,.66,.955);
  menu.style.top=(small?top+endH+captionH:top)+'px';if(!small)menu.style.height=endH+captionH+'px';else menu.style.height='';
  menu.style.opacity=String(emerge);menu.style.transform='translate'+(small?'Y(':'X(')+(1-emerge)*(small?30:60)+'px)';
  const landed=land===1;
  place(cap,edge,top+endH,endW,captionH);cap.style.opacity=String(phase(p,.84,.98));setAccess(menu,p>.93);setAccess(cap,p>.93);setAccess(photo,landed);
  const cover=phase(p,.22,.58);
  const a=[234,232,222],b=[43,57,60],c=[246,245,239];
  stage.style.backgroundColor='rgb('+a.map((n,i)=>Math.round(mix(mix(n,b[i],cover),c[i],land))).join(',')+')';
  stage.style.setProperty('--grid',String((1-cover)*.85));
  updatePlayback(landed);
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(draw)}}
 function sync(){section.style.setProperty('--bar',nav.offsetHeight+'px');queue()}
 skip.addEventListener('click',()=>{
  const y=section.getBoundingClientRect().top+scrollY+section.offsetHeight-stage.clientHeight-nav.offsetHeight;
  scrollTo({top:y,behavior:reduce.matches?'instant':'smooth'});
  // Keyboard users can continue with the first project after the scroll lands.
  if(document.activeElement===skip){
   window.addEventListener('scrollend',()=>{if(!menu.inert)menu.querySelector('button').focus({preventScroll:true})},{once:true})
  }
 });
 new ResizeObserver(sync).observe(nav);new ResizeObserver(queue).observe(stage);
 document.addEventListener('visibilitychange',queue);
 reduce.addEventListener('change',()=>{if(reduce.matches&&!clip.hidden)showStill()});
 new MutationObserver(queue).observe(menu,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',sync);reduce.addEventListener('change',queue);sync();draw()
})();
