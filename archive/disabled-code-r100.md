# Disabled code removed from the page in r101

Everything below was commented out or switched off in r100 and was removed from `6-activitats-mesures-indirectes.html` in r101 (owner review C2). Identifiers here use the pre-r101 names (see the rename table in the handoff, section 3). To restore a piece, port it to the current code by hand; the surrounding code has changed.

## HTML comment

```
<!-- r24 scene 6 disabled: <button class="btn" role="tab" aria-controls="stage" data-s="5">6 · El polze</button> -->
```

## HTML comment

```
<!-- r62 disabled (owner): <div id="bub"></div> -->
```

## HTML comment

```
<!-- r27 disabled: <section class="card" id="board" aria-labelledby="bd-h"></section> -->
```

## CSS bubble

```
/* r62 disabled (owner): #bub{position:relative;display:inline-block;max-width:min(560px,92%);margin:24px 0 0 18px;background:#fff;color:#1c1c1a;border:3px solid #1c1c1a;border-radius:14px;padding:8px 14px;font-weight:600;font-size:16px;line-height:1.35} */
```

## CSS bubble

```
/* r62 disabled (owner): #bub:before{content:"";position:absolute;left:26px;top:-11px;width:16px;height:16px;background:#fff;border-left:3px solid #1c1c1a;border-top:3px solid #1c1c1a;transform:rotate(45deg)} */
```

## CSS bubble

```
/* r62 disabled (owner): #bub .av{display:inline-block;width:24px;height:24px;vertical-align:middle;margin:-3px 8px 0 0} */
```

## CSS esquema board (r25+r26)

```
/* r27 DISABLED (owner): esquema 2D board CSS (r25+r26). To re-enable: remove this comment opener and its closer below, and see HANDOFF v27 section on re-enabling.
r25: esquema board
:root{--t1:#2f7f86;--t2:#c8741a}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--t1:#5fb8c0;--t2:#f0a04b}}
:root[data-theme="dark"]{--t1:#5fb8c0;--t2:#f0a04b}
#board{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#board .bt{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
#board .bt .btn{min-height:42px;min-width:42px;touch-action:manipulation}
#board .bt .btn[disabled]{opacity:.45;cursor:default}
#board .tr{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
#board .bc,.bgh{font:700 19px/1 "Barlow Condensed","Arial Narrow",sans-serif;min-height:42px;padding:0 12px;border:3px solid var(--ink);border-radius:8px;background:var(--card);color:var(--ink);box-shadow:2px 2px 0 var(--ink)}
#board .bc{touch-action:none;cursor:grab}
#board .bc.bx,.bgh.bx{color:var(--acc);border-color:var(--acc)}
.bgh{position:fixed;left:0;top:0;z-index:50;pointer-events:none;display:flex;align-items:center;opacity:.92}
#board button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
#board .bw{display:flex;justify-content:center;align-items:flex-start;margin-top:8px}
#bsv{flex:1 1 0;min-width:0;max-width:calc(60vh*4/3);aspect-ratio:4/3;height:auto;display:block;background:var(--card);color:var(--ink);border:3px solid var(--ink);touch-action:none;cursor:crosshair}
#bdl{pointer-events:none}
#board .bs{display:none}
@media (any-pointer:coarse){#board .bs{display:block;flex:0 0 40px;align-self:stretch;touch-action:pan-y;background:linear-gradient(to left,rgba(128,128,128,.2),transparent)}}
#bsv .bsg{stroke:var(--ink);stroke-width:calc(2px*var(--bu,1));stroke-linecap:round}
#bsv .bpt{fill:var(--ink)}
#bsv .bmk{fill:none;stroke:var(--acc);stroke-width:calc(1.8px*var(--bu,1));stroke-linecap:round}
#bsv .bru{stroke:var(--acc);stroke-width:calc(2px*var(--bu,1));stroke-dasharray:5 4}
#bsv .bring{fill:none;stroke:var(--acc);stroke-width:calc(1.6px*var(--bu,1))}
#bsv .bl{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:calc(15px*var(--bu,1));fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--card);stroke-width:calc(3px*var(--bu,1));stroke-linejoin:round}
#bsv .btl{font-family:system-ui,sans-serif;font-weight:700;font-size:calc(17px*var(--bu,1));text-anchor:middle}
#bsv .cr{fill:var(--card);stroke:var(--ink);stroke-width:calc(1.6px*var(--bu,1))}
#bsv .cu .cr{stroke:var(--acc)}
#bsv .ct{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:calc(13px*var(--bu,1));fill:var(--ink);text-anchor:middle}
#bsv .cu .ct{fill:var(--acc)}
r26: reasons + semafor
#board .rw{display:flex;flex-wrap:wrap;gap:8px 16px;margin:10px 0 0}
#board .rw label{display:flex;align-items:center;gap:8px}
#board .rw .bk{font:700 22px/1 system-ui,sans-serif;color:var(--acc);min-width:44px;text-align:center}
#board .rw select{min-height:42px;max-width:100%;font:inherit;padding:0 8px;border:3px solid var(--ink);border-radius:8px;background:var(--card);color:var(--ink)}
#board .sm{list-style:none;margin:10px 0 0;padding:0}
#board .sm li{margin:2px 0}
#board .sc{margin:6px 0 0;font-weight:700}
#board .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
end of r27 disabled CSS */
```

## JS line comments

```
// r24 (disabled) const V6_=[{a:62,b:6.3,ab:17.5,fh:7.2},{a:65,b:6.2,ab:21.6,fh:8.4},{a:60,b:5.9,ab:14.6,fh:6.6}];
```

## JS line comments

```
// r24 (scene 6 disabled) original: const SN=["arbre","riu","mirall","xemeneia","fanal","polze"];
```

## JS line comments

```
// r24 original (with polze): function readHash(){const h=location.hash.slice(1),m=h.match(/^(arbre|riu|mirall|xemeneia|fanal|polze)-([abc])$/);if(m){vi="abc".indexOf(m[2]);return SN.indexOf(m[1])}vi=Math.max(0,["a","b","c"].indexOf(h));return null}
```

## JS line comments

```
// r48 bench removed (owner): bx(.45,.08,1.6,0x7a5a3a,bn,.45,0);bx(.06,.5,1.6,0x7a5a3a,bn-.22,.75,0);[-.7,.7].forEach(z=>bx(.08,.45,.08,0x2e3338,bn,.22,z));
// r48 bench removed (owner): cast([[-.25,0,-.8],[.25,0,-.8],[.25,0,.8],[-.25,0,.8],[-.25,1,-.8],[.25,1,-.8],[.25,1,.8],[-.25,1,.8]],bn,0);
```

## JS line comments

```
///* scene 6: thumb parallax. Eyes at x=±b/2, thumb on the midline at distance a, facade (AB wide) at distance D=a(1+AB/b): the thumb is exactly on both sight lines eye->corner */
//function b5(){
// const d=V6_[vi],a=d.a/100,b=d.b/100,AB=d.ab,ze=.1,D=a*(1+AB/b),zf=-(ze+D),dp=9,rh=Math.max(2.2,AB*.22),G=[0x3f6a32,0x4b7536,0x335a2c,0x5a7a3a],Y=[0x8a9a4a,0xb0aa62,0x6f8f45];
// S.background=new T.Color(HZ);S.fog=new T.Fog(HZ,110,480);RK=[[0,zf-30,60]];
// grass(900,900,0,0);hills(0,zf/2,263);forest(0,zf/2,150,150,230,243);
// sun.position.set(30,50,35);LS=sun.position.clone();
// const hz=zf-dp/2,pts=[];[-1,1].forEach(u=>[-1,1].forEach(v=>{pts.push([u*AB/2,0,v*dp/2],[u*AB/2,d.fh,v*dp/2])}));pts.push([-AB/2-.5,d.fh+rh,0],[AB/2+.5,d.fh+rh,0]);
// house(0,hz,AB,dp,d.fh,0,[1,0,2][vi],[0xffffff,0xe8c8b8,0xd9b8a8][vi]);cast(pts,0,hz);
// label(V(-AB/2,d.fh+.4,zf),"A");label(V(AB/2,d.fh+.4,zf),"B");
// const pn=(x,z,s,v)=>{pine(x,z,s,0,v);const h=[...ring(.38*s,0,0,0,8),...ring(.25*s,2*s,0,0,8)];[[2.6,4,1.5],[2.1,3.6,3.6],[1.5,3.4,5.6]].forEach(c=>h.push(...ring(c[0]*s,c[2]*s,0,0,12),[0,(c[2]+c[1])*s,0]));cast(h,x,z)};
// pn(-AB/2-9,zf-1,1.1,.9);pn(AB/2+22,zf+5,1,.95);
// sd=411;for(let i=0;i<14;i++){const x=-22+rnd()*44,z=-26+rnd()*40,t=rnd(),s=.9+rnd()*.7;if(Math.abs(x)<7)continue;t<.5?bush(x,z,s*1.2,G):tuft(x,z,1.3,Y)}
// sd=413;[[-14,-20,.9],[17,-38,1.2],[-23,-5,.7]].forEach(q=>rock(q[0],q[1],q[2],0x8a857b));hay(-16,-12,.4);hay(19,-26,-.3);[[-12,-6,1],[13,-12,1],[-18,-22,.9],[21,-4,1],[-9,-32,1],[11,-40,1]].forEach(f=>flowers(f[0],f[1],f[2]));
// const T0=-(ze+a),P4=Object.assign({},PROT,{pt:{x:0,y:1.58,z:ze+a,sh:[...ring(.05,1.49,.27,0,6),...ring(.05,1.58,0,T0,6)]}});
// person(0,0,P4).rotation.y=Math.PI;castPerson(0,0,1,P4);
// pink(V(0,.15,ze),V(0,.15,zf),.1,.2,.012*D);const eP=(ex,tx,t,w)=>{const dx=ex-tx,dz=ze-zf;return[Math.atan2(dx,dz),0,Math.hypot(dx,dz),tx,1.58,zf,t,w,1]},pt=ak>1.2;return{az:pt?.14:.32,el:.12,r:8,t:[pt?.2:.4,1.6,-2.5],ret:3.4,tour:[[.9,.1,5.2,0,1.5,-.6,3,2.4],eP(-b/2,AB/2,2.6,2),eP(b/2,-AB/2,.7,1.8),eP(-b/2,AB/2,.7,1.8),eP(b/2,-AB/2,.7,1.8),[.3,.14,AB+40,0,d.fh/2,zf,4,3]]}}
```

## JS line comments

```
 // r62 disabled (owner): bub:"Tinc un pal i una cinta mètrica.",
```

## JS line comments

```
// r27 disabled:  ch:()=>{const d=V1_[vi];return[fm(d.sh)+" m",fm(Math.hypot(.56*d.sh,2.2))+" m",fm(d.po)+" m",Math.round(d.ps*100)+" cm"]},
```

## JS line comments

```
 // r62 disabled (owner): bub:"Camino des del punt A al punt B. Després, al punt C.<br>Giro un quart de volta i camino fins al punt D i me n’adono que la meva companya al punt B està tapant perfectament la roca.",
```

## JS line comments

```
// r27 disabled:  ch:()=>{const d=V2_[vi];return[fm(d.ab)+" m",fm(d.bc)+" m",fm(d.cd)+" m","3 m"]},
```

## JS line comments

```
 // r62 disabled (owner): bub:"Poso un mirall pla a terra, entre el campanar i jo. Retrocedeixo fins que justament vegi el cim del campanar situat al centre del mirall.",
```

## JS line comments

```
// r27 disabled:  ch:()=>{const d=V3_[vi];return[Math.round(d.ey*100)+" cm",Math.round(d.ey*1.8/1.68*100)+" cm",fm(d.e)+" m",fm(d.d)+" m"]},
```

## JS line comments

```
 // r62 disabled (owner): bub:"Planto dos pals iguals, alineats amb la xemeneia. Em poso darrere del pal més proper al riu i retrocedeixo fins que l’extrem del pal i el cim de la xemeneia queden alineats amb els meus ulls: hi clavo una estaca petita. Després faig el mateix amb l’altre pal.",
```

## JS line comments

```
// r27 disabled:  ch:()=>{const d=V4_[vi];return[fm(d.h)+" m",fm(d.d)+" m",fm(d.f)+" m",fm(d.b)+" m",Math.round(d.e*100)+" cm",Math.round(d.e*1.8/1.68*100)+" cm"]},
 // r63 disabled (owner): hyp:"Terreny pla i horitzontal; la xemeneia i els pals, verticals; el peu de la xemeneia, els pals i les meves dues posicions, alineats sobre el terra; els meus ulls, sempre a la mateixa altura.",
```

## JS line comments

```
 // r62 disabled (owner): bub:"Em poso dret sota la llum, mesuro la distància fins al peu del fanal i la longitud de la meva ombra.",
```

## JS line comments

```
// r27 disabled:  ch:()=>{const d=V5_[vi];return[Math.round(d.h*100)+" cm",fm(d.x)+" m",Math.round(d.s*100)+" cm",fm(d.b)+" m"]},
```

## JS line comments

```
//{cap:"Excursió per una vall: veig una masia al lluny i em pregunto a quina distància és. Però no tinc cap manera de mesurar-ho directament.",
// bub:"Estiro el braç amb el polze amunt, tanco un ull i alineo el polze amb una cantonada de la masia. Sense moure el braç, canvio d’ull: ara el polze s’alinea amb l’altra cantonada.",
// title:"6 · A quina distància és la masia?",
// giv:()=>{const d=V6_[vi];return["Els meus ulls són a "+d.a+" cm del polze (amb el braç ben estès).","La distància entre els meus dos ulls és de "+fm(d.b)+" cm.","A i B són les cantonades de la façana de la masia: AB = "+fm(d.ab)+" m.","Amb només l’ull dret obert, el polze tapa la cantonada A; amb només l’ull esquerre, tapa la cantonada B.","La façana de la masia té "+fm(d.fh)+" m d’altura."]},
// hyp:"El terreny és pla; la façana és vertical i perpendicular a la direcció en què miro; la recta que uneix els meus ulls és paral·lela a la façana; els dos ulls, el polze, A i B són a l’altura dels ulls, en un mateix pla horitzontal; el polze no es mou entre les dues observacions.",
// ask:"A quina distància dels meus ulls és la façana de la masia? Dona el resultat en metres, arrodonit al metre.",sh:"#2f7f86",build:b5}];
```

## JS line comments

```
 // r27 disabled: boardSet(i);
```

## JS line comments

```
// r27 DISABLED (owner): esquema 2D board JS (r25+r26), kept as line comments. Re-enable: remove the leading "// " of every line from here to "end r25", plus the other r27 places (search "r27").
// /* r25: esquema board. Pupils build the 2D scheme ON THE PAGE: two similar triangles, equal-angle marks, data chips and the unknown. Separate <section id="board"> below #mission (never inside #stage). It NEVER reads the WebGL canvas and never solves, hints or checks anything. State lives in memory only (lost on reload). KNOWN LIMITATION: the drawing is POINTER-ONLY (no keyboard drawing in this round). Phase 1 + r26 (reason selector + completeness semafor). Still pending: parallel marks, free-text chip, rename, wide layout. */
// const BS={};/* key "scene-variant" -> {n,pts,segs,marks,chips,hist}; survives tab/variant switches */
// let bdEl=document.getElementById("board"),bdSvg=null,bdS=null,bdTool="seg",bdMk="r",bdG=null,bdCf=0,bdCt=0;
// const bdTP=Math.PI*2,bdMd=x=>((x%bdTP)+bdTP)%bdTP,bdCl=(v,a,b)=>Math.max(a,Math.min(b,v)),bdK=(a,b)=>a<b?a+"-"+b:b+"-"+a,bdLet="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// /* bdU: on small screens the board is drawn at <1 px per user unit; text, dots and strokes are enlarged by bdU() so they stay readable (never below ~.96 screen px per unit) */
// const bdU=()=>Math.max(1,.96/bdScale());
// const bdCW=c=>Math.max(26,c.txt.length*7.6+14)*bdU(),bdCH=()=>20*bdU();
// const bdP=id=>bdS.pts.find(p=>p.id===id);
// const bdScale=()=>{const m=bdSvg&&bdSvg.getScreenCTM();return m&&m.a>0?m.a:1};
// const bdR=()=>22/bdScale();
// function bdXY(e){const m=bdSvg.getScreenCTM();if(!m)return null;const p=bdSvg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());return{x:q.x,y:q.y}}
// function bdXYc(e){const q=bdXY(e);return q&&{x:bdCl(q.x,0,400),y:bdCl(q.y,0,300)}}
// const bdSnapStr=()=>JSON.stringify({pts:bdS.pts,segs:bdS.segs,marks:bdS.marks,chips:bdS.chips});
// function bdRestore(s){const o=JSON.parse(s);bdS.pts=o.pts;bdS.segs=o.segs;bdS.marks=o.marks;bdS.chips=o.chips}
// function bdPush(s){bdS.hist.push(s);if(bdS.hist.length>50)bdS.hist.shift()}
// function boardSet(i){bdCancel();clearTimeout(bdCt);bdCf=0;
//  const key=i+"-"+vi;if(!BS[key])BS[key]={n:0,pts:[],segs:[],marks:[],chips:[],hist:[],why:{}};bdS=BS[key];
//  const tr=SC[i].ch().map(t=>'<button type="button" class="bc">'+t.replace(/ /g,"\u00A0")+'</button>').join("")+'<button type="button" class="bc bx" data-u="1">x</button>';
//  const tb=(t,l)=>'<button type="button" class="btn" data-t="'+t+'" aria-pressed="false">'+l+'</button>',mk=(k,l,a)=>'<button type="button" class="btn" data-k="'+k+'" aria-label="'+a+'" aria-pressed="false">'+l+'</button>';
//  bdEl.innerHTML='<h2 id="bd-h">El teu esquema</h2><div class="bt" role="group" aria-label="Eines">'+tb("seg","Segment")+tb("pt","Punt")+tb("mark","Marca")+tb("mv","Mou")+tb("del","Esborra")+'<button type="button" class="btn" data-a="undo">Desfer</button><button type="button" class="btn" data-a="clr">Esborra-ho tot</button></div>'+
//   '<div class="bt" id="bdm" role="group" aria-label="Tipus de marca">'+mk("r","⊾","Angle recte")+mk("1","⌒","Un arc")+mk("2","⌒⌒","Dos arcs")+mk("3","⌒⌒⌒","Tres arcs")+'</div>'+
//   '<div class="tr" role="group" aria-label="Dades">'+tr+'</div>'+
//   '<div class="bw"><svg id="bsv" viewBox="0 0 400 300" role="group" aria-label="Pissarra de l’esquema"><defs><pattern id="bdg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-opacity=".13"/></pattern></defs><rect width="400" height="300" fill="url(#bdg)"/><g id="bdl"></g></svg><div class="bs" aria-hidden="true"></div></div>'+
//    '<div class="rw" id="bdr" role="group" aria-label="Motius de les marques"></div><div id="bds" aria-live="polite"></div>';
//  bdSvg=document.getElementById("bsv");bdUI();bdDraw()}
// function bdUI(){bdEl.querySelectorAll("[data-t]").forEach(b=>{const on=b.dataset.t===bdTool;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
//  const m=document.getElementById("bdm");if(!m)return;/* kind row is always rendered (no layout jump when switching tools); inactive unless the Marca tool is on */
//  m.querySelectorAll("[data-k]").forEach(b=>{const on=b.dataset.k===bdMk;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.disabled=bdTool!=="mark"});
//  bdEl.querySelector("[data-a=undo]").disabled=!bdS.hist.length;
//  bdEl.querySelector("[data-a=clr]").disabled=!(bdS.pts.length||bdS.chips.length)}
// /* ---- geometry helpers ---- */
// function bdCpos(c){if(c.seg!==null){const s=bdS.segs.find(s=>s.id===c.seg),a=s&&bdP(s.a),b=s&&bdP(s.b);
//   if(a&&b){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,o=6+bdCW(c)/2*Math.abs(nx)+bdCH()/2*Math.abs(ny);return{x:a.x+dx*c.t+nx*o*c.sd,y:a.y+dy*c.t+ny*o*c.sd}}}
//  return{x:c.x,y:c.y}}
// function bdAnchor(c,x,y){c.seg=null;c.x=x;c.y=y;let best=null,bd=16;
//  for(const s of bdS.segs){const a=bdP(s.a),b=bdP(s.b);if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1)continue;
//   const t=bdCl(((x-a.x)*dx+(y-a.y)*dy)/L2,0,1),d=Math.hypot(x-(a.x+dx*t),y-(a.y+dy*t));if(d<bd){bd=d;best={s,t,cr:dx*(y-a.y)-dy*(x-a.x)}}}
//  if(best){c.seg=best.s.id;c.t=best.t;c.sd=best.cr<0?-1:1}}
// function bdX(s,u){const[a,b]=s,[c,d]=u,r1x=b.x-a.x,r1y=b.y-a.y,r2x=d.x-c.x,r2y=d.y-c.y,den=r1x*r2y-r1y*r2x;if(Math.abs(den)<1e-6)return null;
//  const t=((c.x-a.x)*r2y-(c.y-a.y)*r2x)/den,w=((c.x-a.x)*r1y-(c.y-a.y)*r1x)/den,e1=3/Math.hypot(r1x,r1y),e2=3/Math.hypot(r2x,r2y);
//  if(t<=e1||t>=1-e1||w<=e2||w>=1-e2)return null;return{x:a.x+r1x*t,y:a.y+r1y*t}}
// /* snap order: (1) existing point, (2) crossing of two segments, then nearest point on the interior of a segment, (3) grid. R = 22 px in user units. ex = point ids being dragged (they and their segments are ignored) */
// function bdSnap(x,y,ex){const S_=bdS,R=bdR(),P=new Map(S_.pts.map(p=>[p.id,p]));let b=null,bd=R;
//  for(const p of S_.pts){if(ex&&ex.has(p.id))continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b={k:"p",id:p.id,x:p.x,y:p.y}}}
//  if(b)return b;
//  const L=[];for(const s of S_.segs){if(ex&&(ex.has(s.a)||ex.has(s.b)))continue;const a=P.get(s.a),c=P.get(s.b);if(a&&c&&Math.hypot(c.x-a.x,c.y-a.y)>=1)L.push([a,c,s.id])}
//  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const q=bdX(L[i],L[j]);if(q){const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b={k:"i",x:q.x,y:q.y}}}}
//  if(b)return b;
//  for(const[a,c,id]of L){const dx=c.x-a.x,dy=c.y-a.y,l=Math.hypot(dx,dy),t=((x-a.x)*dx+(y-a.y)*dy)/(l*l);if(t*l<=3||(1-t)*l<=3)continue;
//   const qx=a.x+dx*t,qy=a.y+dy*t,d=Math.hypot(qx-x,qy-y);if(d<bd){bd=d;b={k:"s",x:qx,y:qy,seg:id}}}
//  if(b)return b;
//  return{k:"g",x:bdCl(Math.round(x/20)*20,0,400),y:bdCl(Math.round(y/20)*20,0,300)}}
// function bdPid(sn){if(sn.k==="p")return sn.id;const id=++bdS.n,u=new Set(bdS.pts.map(p=>p.l));let l="";for(const ch of bdLet)if(!u.has(ch)){l=ch;break}bdS.pts.push({id,x:sn.x,y:sn.y,l});return id}
// /* ---- triangle detection ----
//    Each drawn segment is a chain of points: its two ends plus every point within 3 units of it strictly between the ends (split-edge rule).
//    cl = every PAIR of points of one chain (so a long side such as T-S that passes through a head point H still counts as one side of the big triangle: nested figures, scene 5);
//    sub = consecutive pairs only (the real neighbours at a vertex; used for the angle sectors). */
// function bdGraph(P){const cl=new Map(),sub=new Map(),ch=[],bs=new Map(),add=(a,b)=>{if(!sub.has(a))sub.set(a,[]);sub.get(a).push(b)};
//  for(const s of bdS.segs){const a=P.get(s.a),b=P.get(s.b);if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<1)continue;
//   const c=[{id:a.id,t:0},{id:b.id,t:1}];
//   for(const p of P.values()){if(p.id===a.id||p.id===b.id)continue;const t=((p.x-a.x)*dx+(p.y-a.y)*dy)/(L*L);if(t<=0||t>=1)continue;
//    if(Math.abs((p.x-a.x)*dy-(p.y-a.y)*dx)/L<3&&t*L>1&&(1-t)*L>1)c.push({id:p.id,t})}
//   c.sort((u,v)=>u.t-v.t);const ids=c.map(o=>o.id);ch.push(ids);bs.set(s.id,c);
//   for(let i=0;i<ids.length;i++){if(i+1<ids.length){add(ids[i],ids[i+1]);add(ids[i+1],ids[i])}
//    for(let j=i+1;j<ids.length;j++){const k=bdK(ids[i],ids[j]);if(!cl.has(k)||cl.get(k)>s.id)cl.set(k,s.id)}}}
//  return{cl,sub,ch,bs}}
// function bdTris(P,G){const ids=[...P.keys()].sort((a,b)=>a-b),out=[];if(ids.length>150)return out;
//  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const ab=G.cl.get(bdK(ids[i],ids[j]));if(ab===undefined)continue;
//   for(let k=j+1;k<ids.length;k++){const bc=G.cl.get(bdK(ids[j],ids[k])),ac=G.cl.get(bdK(ids[i],ids[k]));if(bc===undefined||ac===undefined)continue;
//    const a=ids[i],b=ids[j],c=ids[k];if(G.ch.some(h=>h.includes(a)&&h.includes(b)&&h.includes(c)))continue;
//    const A=P.get(a),B=P.get(b),C=P.get(c);if(Math.abs((B.x-A.x)*(C.y-A.y)-(C.x-A.x)*(B.y-A.y))/2<=1)continue;
//    out.push([a,b,c,Math.max(ab,bc,ac)])}}
//  out.sort((u,v)=>u[3]-v[3]||u[0]-v[0]||u[1]-v[1]||u[2]-v[2]);return out}
// /* ---- drawing (SVG redrawn only on change) ---- */
// function bdDraw(){if(!bdSvg)return;const S_=bdS,P=new Map(S_.pts.map(p=>[p.id,p])),G=bdGraph(P),tr=bdTris(P,G),f=n=>Math.round(n*10)/10,u=bdU();let h="";bdSvg.style.setProperty("--bu",u);
//  tr.forEach((t,i)=>{const q=t.slice(0,3).map(id=>P.get(id)),v=i%2?"--t2":"--t1";
//   h+='<polygon points="'+q.map(p=>f(p.x)+","+f(p.y)).join(" ")+'" style="fill:var('+v+')" fill-opacity=".16"/>'});
//  S_.segs.forEach(s=>{const a=P.get(s.a),b=P.get(s.b);if(a&&b)h+='<line class="bsg" x1="'+f(a.x)+'" y1="'+f(a.y)+'" x2="'+f(b.x)+'" y2="'+f(b.y)+'"/>'});
//  S_.marks.forEach(m=>{const p=P.get(m.pt),a=P.get(m.n1),b=P.get(m.n2);if(!p||!a||!b)return;
//   const t1=Math.atan2(a.y-p.y,a.x-p.x),t2=Math.atan2(b.y-p.y,b.x-p.x);
//   if(m.k==="r"){const s=11,ux=Math.cos(t1)*s,uy=Math.sin(t1)*s,wx=Math.cos(t2)*s,wy=Math.sin(t2)*s;
//    h+='<path class="bmk" d="M'+f(p.x+ux)+" "+f(p.y+uy)+"L"+f(p.x+ux+wx)+" "+f(p.y+uy+wy)+"L"+f(p.x+wx)+" "+f(p.y+wy)+'"/>'}
//   else{const n=+m.k,lg=bdMd(t2-t1)>Math.PI?1:0;for(let j=0;j<n;j++){const r=16+5*j;
//    h+='<path class="bmk" d="M'+f(p.x+r*Math.cos(t1))+" "+f(p.y+r*Math.sin(t1))+"A"+r+" "+r+" 0 "+lg+" 1 "+f(p.x+r*Math.cos(t2))+" "+f(p.y+r*Math.sin(t2))+'"/>'}}});
//  S_.pts.forEach(p=>{h+='<circle class="bpt" cx="'+f(p.x)+'" cy="'+f(p.y)+'" r="'+f(4*u)+'"/>';if(!p.l)return;
//   let sx=0,sy=0;(G.sub.get(p.id)||[]).forEach(id=>{const o=P.get(id),d=Math.hypot(o.x-p.x,o.y-p.y)||1;sx+=(o.x-p.x)/d;sy+=(o.y-p.y)/d});
//   const m=Math.hypot(sx,sy),ux=m>.3?-sx/m:.7,uy=m>.3?-sy/m:-.7;
//   h+='<text class="bl" x="'+f(p.x+ux*13*u)+'" y="'+f(p.y+uy*13*u+5*u)+'">'+p.l+'</text>'});
//  tr.forEach((t,i)=>{const q=t.slice(0,3).map(id=>P.get(id));if(i<20)h+='<text class="btl" style="fill:var('+(i%2?"--t2":"--t1")+')" x="'+f((q[0].x+q[1].x+q[2].x)/3)+'" y="'+f((q[0].y+q[1].y+q[2].y)/3+6*u)+'">'+String.fromCharCode(0x2460+i)+'</text>'});
//  S_.chips.forEach(c=>{const q=bdCpos(c),w=bdCW(c);
//   h+='<g class="'+(c.unk?"cu":"")+'"><rect class="cr" x="'+f(q.x-w/2)+'" y="'+f(q.y-bdCH()/2)+'" width="'+f(w)+'" height="'+f(bdCH())+'" rx="5"/><text class="ct" x="'+f(q.x)+'" y="'+f(q.y+4.5*u)+'">'+c.txt+'</text></g>'});
//  const g=bdG,ring=s=>'<circle class="bring" cx="'+f(s.x)+'" cy="'+f(s.y)+'" r="'+f(7*u)+'"/>';
//  if(g&&g.k==="seg")h+='<line class="bru" x1="'+f(g.a.x)+'" y1="'+f(g.a.y)+'" x2="'+f(g.cur.x)+'" y2="'+f(g.cur.y)+'"/>'+ring(g.a)+ring(g.cur);
//  else if(g&&g.k==="pt")h+=ring(g.cur);
//  bdSvg.querySelector("#bdl").innerHTML=h;bdSem(P,G,tr)}
// /* ---- r26: reasons (AA) + completeness semafor. FEEDBACK ABOUT COMPLETENESS ONLY: never says right/wrong, never names which data to use. Same reason list in every scene (a per-scene list would leak the solution). ---- */
// const BDW=["Angle recte","Oposats pel vèrtex","Corresponents entre paral·leles","Alterns interns","Angle comú","Llei de la reflexió"],BDKN={r:["⊾","Angle recte"],"1":["⌒","Un arc"],"2":["⌒⌒","Dos arcs"],"3":["⌒⌒⌒","Tres arcs"]};
// /* a mark belongs to triangle t if t has the vertex m.pt and its two edges there point the same way (within 3 degrees) as the rays to m.n1 and m.n2 */
// function bdMemb(m,t,P){const q=t.slice(0,3),p=P.get(m.pt);if(!p||!q.includes(m.pt)||!P.get(m.n1)||!P.get(m.n2))return false;
//   const o=q.filter(id=>id!==m.pt),ag=id=>{const r=P.get(id);return Math.atan2(r.y-p.y,r.x-p.x)},sm=(x,y)=>{const d=bdMd(ag(x)-ag(y));return Math.min(d,bdTP-d)<.0524};
//   return(sm(o[0],m.n1)&&sm(o[1],m.n2))||(sm(o[0],m.n2)&&sm(o[1],m.n1))}
// /* a chip is on a side of a detected triangle if it is anchored to a segment whose chain holds two vertices of that triangle and the chip sits between them */
// function bdOnSide(c,G,tr){if(c.seg===null)return false;const ch=G.bs.get(c.seg);if(!ch)return false;const T=new Map(ch.map(o=>[o.id,o.t]));
//   return tr.some(t=>{const q=t.slice(0,3);for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const u=T.get(q[i]),v=T.get(q[j]);if(u!==undefined&&v!==undefined&&c.t>=Math.min(u,v)-.03&&c.t<=Math.max(u,v)+.03)return true}return false})}
// function bdRea(){const r=document.getElementById("bdr");if(!r)return;const S_=bdS,ks=["r","1","2","3"].filter(k=>S_.marks.some(m=>m.k===k)),key=ks.join();if(r.dataset.k===key)return;r.dataset.k=key;
//   Object.keys(S_.why).forEach(k=>{if(!ks.includes(k))delete S_.why[k]});
//   r.innerHTML=ks.map(k=>'<label><span class="bk" aria-hidden="true">'+BDKN[k][0]+'</span><select data-w="'+k+'" aria-label="Motiu de la marca: '+BDKN[k][1].toLowerCase()+'"><option value="">— tria el motiu —</option>'+BDW.map(w=>'<option'+(S_.why[k]===w?" selected":"")+'>'+w+'</option>').join("")+'</select></label>').join("")}
// function bdSem(P,G,tr){const el=document.getElementById("bds");if(!el)return;bdRea();const S_=bdS;let h="";
//   if(S_.segs.length){const tt=tr.slice(0,30),K=tt.map(t=>new Set(S_.marks.filter(m=>bdMemb(m,t,P)).map(m=>m.k)));let two=false;
//    for(let i=0;i<K.length&&!two;i++)for(let j=i+1;j<K.length&&!two;j++){let n=0;K[i].forEach(k=>{if(K[j].has(k))n++});if(n>=2)two=true}
//    const used=[...new Set(S_.marks.map(m=>m.k))],
//    L=[[tr.length>=2,"Hi ha dos triangles tancats."],[two,"Hi ha angles marcats a tots dos triangles."],[used.length>0&&used.every(k=>S_.why[k]),"Cada marca té el seu motiu."],
//     [S_.chips.some(c=>c.unk&&bdOnSide(c,G,tr)),"La incògnita és sobre un costat."],[S_.chips.filter(c=>!c.unk&&bdOnSide(c,G,tr)).length>=3,"Hi ha dades sobre costats dels triangles."]];
//    h='<ul class="sm">'+L.map(x=>'<li><span aria-hidden="true">'+(x[0]?"●":"○")+'</span> <span class="vh">'+(x[0]?"fet: ":"pendent: ")+'</span>'+x[1]+'</li>').join("")+'</ul>'+(L.every(x=>x[0])?'<p class="sc">Esquema complet.</p>':"")}
//   if(el._h!==h){el._h=h;el.innerHTML=h}}
// /* ---- hit tests and deletion ---- */
// function bdHit(x,y,mode){const S_=bdS,P=new Map(S_.pts.map(p=>[p.id,p])),R=bdR(),sc_=bdScale();
//  for(let i=S_.chips.length-1;i>=0;i--){const c=S_.chips[i],q=bdCpos(c);if(Math.abs(x-q.x)<=bdCW(c)/2+4&&Math.abs(y-q.y)<=bdCH()/2+4)return{k:"c",id:c.id}}
//  const pn=rad=>{let b=null,bd=rad;S_.pts.forEach(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p}});return b};
//  if(mode==="mv"){const p=pn(R);return p?{k:"p",id:p.id}:null}
//  let p=pn(10/sc_);if(p)return{k:"p",id:p.id};
//  for(let i=S_.marks.length-1;i>=0;i--){const m=S_.marks[i],o=P.get(m.pt),a=P.get(m.n1),b=P.get(m.n2);if(!o||!a||!b)continue;
//   const d=Math.hypot(x-o.x,y-o.y),outer=(m.k==="r"?16:16+5*(+m.k-1))+12/sc_;if(d>outer)continue;
//   const t1=Math.atan2(a.y-o.y,a.x-o.x),t2=Math.atan2(b.y-o.y,b.x-o.x);if(bdMd(Math.atan2(y-o.y,x-o.x)-t1)<bdMd(t2-t1))return{k:"m",id:m.id}}
//  p=pn(R);if(p)return{k:"p",id:p.id};
//  let best=null,bd=12/sc_;
//  for(const s of S_.segs){const a=P.get(s.a),b=P.get(s.b);if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1)continue;
//   const t=bdCl(((x-a.x)*dx+(y-a.y)*dy)/L2,0,1),d=Math.hypot(x-(a.x+dx*t),y-(a.y+dy*t));if(d<bd){bd=d;best=s}}
//  return best?{k:"s",id:best.id}:null}
// function bdPrune(){const P=new Map(bdS.pts.map(p=>[p.id,p])),G=bdGraph(P);bdS.marks=bdS.marks.filter(m=>G.cl.has(bdK(m.pt,m.n1))&&G.cl.has(bdK(m.pt,m.n2)))}
// function bdDelSeg(id){bdS.chips.forEach(c=>{if(c.seg===id){const q=bdCpos(c);c.seg=null;c.x=q.x;c.y=q.y}});bdS.segs=bdS.segs.filter(s=>s.id!==id);bdPrune()}
// function bdDelPt(id){bdS.segs.filter(s=>s.a===id||s.b===id).forEach(s=>bdDelSeg(s.id));bdS.marks=bdS.marks.filter(m=>m.pt!==id&&m.n1!==id&&m.n2!==id);bdS.pts=bdS.pts.filter(p=>p.id!==id);bdPrune()}
// function bdDelete(h){if(h.k==="c")bdS.chips=bdS.chips.filter(c=>c.id!==h.id);else if(h.k==="m")bdS.marks=bdS.marks.filter(m=>m.id!==h.id);else if(h.k==="p")bdDelPt(h.id);else bdDelSeg(h.id)}
// /* a dragged point released on another point: merge a into b */
// function bdMerge(a,b){const S_=bdS;S_.chips.forEach(c=>{const q=bdCpos(c);c.x=q.x;c.y=q.y});
//  S_.segs.forEach(s=>{if(s.a===a)s.a=b;if(s.b===a)s.b=b});const seen=new Set();
//  S_.segs=S_.segs.filter(s=>{if(s.a===s.b)return false;const k=bdK(s.a,s.b);if(seen.has(k))return false;seen.add(k);return true});
//  S_.chips.forEach(c=>{if(c.seg!==null&&!S_.segs.some(s=>s.id===c.seg))c.seg=null});
//  S_.marks.forEach(m=>{if(m.pt===a)m.pt=b;if(m.n1===a)m.n1=b;if(m.n2===a)m.n2=b});const sm=new Set();
//  S_.marks=S_.marks.filter(m=>{if(m.pt===m.n1||m.pt===m.n2||m.n1===m.n2)return false;const k=m.pt+"-"+m.n1+"-"+m.n2;if(sm.has(k))return false;sm.add(k);return true});
//  S_.pts=S_.pts.filter(p=>p.id!==a);bdPrune()}
// /* mark tool: the tap direction picks the sector between two consecutive edges at the nearest vertex; same sector again = change kind / remove */
// function bdMarkAt(q){const S_=bdS,P=new Map(S_.pts.map(p=>[p.id,p]));let p=null,bd=bdR()*1.3;S_.pts.forEach(o=>{const d=Math.hypot(o.x-q.x,o.y-q.y);if(d<bd){bd=d;p=o}});if(!p)return;
//  const nb=[...new Set(bdGraph(P).sub.get(p.id)||[])];if(nb.length<2)return;
//  const A=nb.map(id=>({id,a:Math.atan2(P.get(id).y-p.y,P.get(id).x-p.x)})).sort((u,v)=>u.a-v.a),f=Math.atan2(q.y-p.y,q.x-p.x);let n1=null,n2=null;
//  for(let i=0;i<A.length;i++){const u=A[i],v=A[(i+1)%A.length],sp=bdMd(v.a-u.a);if(sp<1e-6)continue;if(bdMd(f-u.a)<sp){n1=u.id;n2=v.id;break}}
//  if(n1===null)return;const s0=bdSnapStr(),ex=S_.marks.find(m=>m.pt===p.id&&m.n1===n1&&m.n2===n2);
//  if(ex){if(ex.k===bdMk)S_.marks=S_.marks.filter(m=>m!==ex);else ex.k=bdMk}else S_.marks.push({id:++S_.n,pt:p.id,n1,n2,k:bdMk});bdPush(s0)}
// /* ---- gestures (Pointer Events; window listeners while a gesture is active) ---- */
// function bdGo(){window.addEventListener("pointermove",bdMove);window.addEventListener("pointerup",bdUp);window.addEventListener("pointercancel",bdCancel);document.addEventListener("keydown",bdKey)}
// function bdStop(){window.removeEventListener("pointermove",bdMove);window.removeEventListener("pointerup",bdUp);window.removeEventListener("pointercancel",bdCancel);document.removeEventListener("keydown",bdKey);if(bdG&&bdG.gh)bdG.gh.remove();bdG=null}
// function bdCancel(){const g=bdG;if(!g)return;if(g.s0&&(g.k==="mp"||g.k==="mc"))bdRestore(g.s0);bdStop();if(bdSvg&&bdS)bdDraw()}
// function bdKey(e){if(e.key==="Escape")bdCancel()}
// function bdDown(e){if(bdG||!e.isPrimary||(e.pointerType==="mouse"&&e.button!==0))return;const t=e.target;
//  const c=t.closest&&t.closest(".bc");
//  if(c&&bdEl.contains(c)){e.preventDefault();const gh=document.createElement("div");gh.className="bgh"+(c.dataset.u?" bx":"");gh.textContent=c.textContent;document.body.appendChild(gh);
//   bdG={k:"tray",pid:e.pointerId,txt:c.textContent,unk:!!c.dataset.u,gh};try{c.setPointerCapture(e.pointerId)}catch(_){}bdGo();bdMove(e);return}
//  if(!(t.closest&&t.closest("#bsv")))return;const q=bdXYc(e);if(!q)return;e.preventDefault();try{bdSvg.setPointerCapture(e.pointerId)}catch(_){}
//  const s0=bdSnapStr(),pid=e.pointerId;
//  if(bdTool==="seg"){const a=bdSnap(q.x,q.y);bdG={k:"seg",pid,a,cur:a}}
//  else if(bdTool==="pt")bdG={k:"pt",pid,cur:bdSnap(q.x,q.y)};
//  else if(bdTool==="mark")bdG={k:"mark",pid,q,cx:e.clientX,cy:e.clientY};
//  else{const h=bdHit(q.x,q.y,bdTool);if(!h)return;
//   if(bdTool==="mv"){if(h.k==="p")bdG={k:"mp",pid,id:h.id,s0,mv:0,sn:null};else if(h.k==="c")bdG={k:"mc",pid,id:h.id,s0,mv:0};else return}
//   else bdG={k:"del",pid,h}}
//  bdGo();bdDraw()}
// function bdMove(e){const g=bdG;if(!g||e.pointerId!==g.pid)return;
//  if(g.k==="tray"){g.gh.style.transform="translate("+e.clientX+"px,"+e.clientY+"px) translate(-50%,-50%)";return}
//  const q=bdXYc(e);if(!q)return;
//  if(g.k==="seg"||g.k==="pt")g.cur=bdSnap(q.x,q.y);
//  else if(g.k==="mp"){const p=bdP(g.id),sn=bdSnap(q.x,q.y,new Set([g.id]));p.x=sn.x;p.y=sn.y;g.sn=sn;g.mv=1}
//  else if(g.k==="mc"){const c=bdS.chips.find(c=>c.id===g.id);c.seg=null;c.x=q.x;c.y=q.y;g.mv=1}
//  else return;
//  bdDraw()}
// function bdUp(e){const g=bdG;if(!g||e.pointerId!==g.pid)return;const S_=bdS;
//  if(g.k==="tray"){const r=bdSvg.getBoundingClientRect();
//   if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){const q=bdXYc(e),s0=bdSnapStr(),c={id:++S_.n,txt:g.txt,unk:g.unk,seg:null,t:0,x:q.x,y:q.y,sd:1};bdAnchor(c,q.x,q.y);S_.chips.push(c);bdPush(s0)}}
//  else if(g.k==="seg"){const q=bdXYc(e)||g.cur,b=bdSnap(q.x,q.y),dup=g.a.k==="p"&&b.k==="p"&&S_.segs.some(s=>bdK(s.a,s.b)===bdK(g.a.id,b.id));
//   if(!dup&&Math.hypot(b.x-g.a.x,b.y-g.a.y)>=10){const s0=bdSnapStr(),ia=bdPid(g.a),ib=bdPid(b);S_.segs.push({id:++S_.n,a:ia,b:ib});bdPush(s0)}}
//  else if(g.k==="pt"){const q=bdXYc(e),b=q?bdSnap(q.x,q.y):g.cur;if(b.k!=="p"){const s0=bdSnapStr();bdPid(b);bdPush(s0)}}
//  else if(g.k==="mark"){if(Math.hypot(e.clientX-g.cx,e.clientY-g.cy)<10)bdMarkAt(g.q)}
//  else if(g.k==="mp"){if(g.mv){if(g.sn&&g.sn.k==="p")bdMerge(g.id,g.sn.id);if(bdSnapStr()!==g.s0)bdPush(g.s0)}}
//  else if(g.k==="mc"){if(g.mv){const c=S_.chips.find(c=>c.id===g.id),q=bdXYc(e)||{x:c.x,y:c.y};bdAnchor(c,q.x,q.y);if(bdSnapStr()!==g.s0)bdPush(g.s0)}}
//  else if(g.k==="del"){const q=bdXYc(e),h=q&&bdHit(q.x,q.y,"del");if(h&&h.k===g.h.k&&h.id===g.h.id){const s0=bdSnapStr();bdDelete(h);bdPush(s0)}}
//  bdStop();bdUI();bdDraw()}
// bdEl.addEventListener("pointerdown",bdDown);
// bdEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!bdS)return;
//  if(b.dataset.t){bdTool=b.dataset.t;bdUI();return}
//  if(b.dataset.k){bdMk=b.dataset.k;bdUI();return}
//  if(b.dataset.a==="undo"){const s=bdS.hist.pop();if(s){bdRestore(s);bdDraw();bdUI()}return}
//  if(b.dataset.a==="clr"){/* two-tap confirm inside the button (no dialog) */
//   if(bdCf){clearTimeout(bdCt);bdCf=0;b.textContent="Esborra-ho tot";const s0=bdSnapStr();bdS.pts=[];bdS.segs=[];bdS.marks=[];bdS.chips=[];bdPush(s0);bdDraw();bdUI()}
//   else{bdCf=1;b.textContent="Segur?";bdCt=setTimeout(()=>{bdCf=0;b.textContent="Esborra-ho tot"},3000)}}});
// bdEl.addEventListener("change",e=>{const t=e.target;if(!bdS||!t.dataset||!t.dataset.w)return;if(t.value)bdS.why[t.dataset.w]=t.value;else delete bdS.why[t.dataset.w];bdDraw()});
// /* end r25 */
```

## scene 2 conversation call (r81)

```
/* r81 disabled (owner): if(!RM.matches)conv(WK,WK2,i1,i2); */
```

## lamp bench AO (r48)

```
/* r48 bench removed (owner): ao(-d.b,0,.4,1.5,.45); */
```

## lamp bench sentence (r48)

```
/* r48 bench removed (owner), sentence commented out: ,"A l’altra banda del fanal, un banc és a "+fm(d.b)+" m del seu peu." */
```

## bubble paint in setScene (r62)

```
/* r62 disabled (owner): document.getElementById("bub").innerHTML=avt(d.sh)+fmt(d.bub,i==1||i==5); */
```

## conversation gestures C1 (r57; disabled r81) + PUDDLE/RAIN flags

```
/* r57 C1 (owner-approved, PEOPLE-MOTION spec §9): talking gestures between the two figures of scene 2 (b1). Additive layer run by cvStep() right after idStep(); walkPose has already written arms/head this frame (done figures are reset to rest first), so nothing accumulates. Window: both walkers started, distance <3.2 m (enter) / >4.2 m (exit); per figure it yields (weight ramps .5 s) during act plant/set/look (also .4 s before one), while carrying, and while a done figure is in an idle burst or a.busy. Turn-taking: speaker 3-8 s, pause .4-1 s. Speaker: gesture units (prep .25-.4, 1-3 beat strokes, hold, retract .3-.5) with the arm nearer to the partner, beats only (never deictic), blended over the walking swing (shoulder -.55..-1, elbow .9..1.5 via U.eb), nod at stroke apex (+-.08 s); listener: backchannel nods + brief gaze breaks. Gaze: head/torso split like M1, spr halflife .1. Shadow: when the hand leaves the torso ring w.xo = o with pt.sh (hand + elbow rings), used by walkPose's shadowAt (1 frame lag) or by cvStep for done figures. Safety: if both walkers are done the window is cut after 30 s (no always-on motion). Own clock-seeded mkr, never rnd()/sd. Reduced motion: nothing. cvOff() resets the springs and calls idRest for done figures. */
/* r83 (owner): scene 3 (tab 3) shows a rain PUDDLE instead of the flat mirror. PUDDLE=1: irregular blob (ShapeGeometry) with the SAME reflection pass, slightly tinted, wet-ground decals, card texts and tab say "bassal". PUDDLE=0: the original rectangular mirror, frame and texts (all mirror code is kept; the tab label in the HTML must then be set back to "3 · El mirall"). */
const PUDDLE=1;
/* r84 (owner, scene 3): RAIN=1 = it has just stopped raining (wet paving sheen, shallow puddles, rivulets, mud, overcast soft light, one passer-by with an open umbrella in the first ~10 s); 0 = r83 look */
const RAIN=1;
let CV=null;
function conv(A,B,aA,aB){const mk=(w,a)=>({w,a,on:0,r:0,gy:{x:0,v:0},gp:{x:0,v:0},ws:{x:0,v:0},sk:{x:0,v:0},u:null,gap:0,av:null,na:0,nn:0,ns:[],q:1,s0:-.8,f0:1.1});
 CV={r:mkr(((Math.imul((performance.now()*1000)|0,2654435761)+Math.imul(++GS,40503))>>>0)%2147483000+7),lt:0,t:0,on:0,sp:0,tt:0,pa:0,bd:0,c:[mk(A,aA),mk(B,aB)]};for(let i=0;i<4;i++)CV.r()}
function cvTurn(V){const r=V.r,c=V.c[V.sp],l=V.c[1-V.sp];V.tt=3+5*r();V.pa=0;c.av={t0:V.t,T:1+.5*r(),s:r()<.5?-1:1,p:.1};c.gap=V.t+.2+.4*r();l.nn=V.t+1+2*r();l.na=V.t+1.5+3*r()}
function cvCut(c,V){const u=c.u;if(u&&V.t<u.ta){u.e0=Math.min(1,SS((V.t-u.t0)/u.Tp));u.ta=V.t}}
function cvEl(c){const w=c.w,a=c.a;if(a.busy&&!c.on)return 0;if(w.done)return c.on||!a.b?1:0;const s=w.st;if(!s||s.act==="plant"||s.act==="set"||s.act==="look"||(w.si>=0&&w.ci<=w.si))return 0;const n=w.ST[w.ci+1];return n&&n.act&&s.t1-w.tt<.4?0:1}
function cvOff(V,c){const w=c.w,a=c.a;c.on=0;c.u=null;c.av=null;c.ns.length=0;c.gy.x=c.gy.v=c.gp.x=c.gp.v=c.ws.x=c.ws.v=c.sk.x=c.sk.v=0;a.busy=0;w.xo=null;
 if(w.done){idRest(a);spineRest(w.g.U);shadowAt(w.fx,w.fz,w);a.b=null;a.nx=performance.now()+1500+V.r()*6000}need=Math.max(need,1)}
function cvStep(){const V=CV;if(!V)return;const now=performance.now(),dt=Math.min(.1,(now-(V.lt||now))/1000);V.lt=now;
 if(RM.matches){for(const c of V.c)if(c.on)cvOff(V,c);V.on=0;return}
 const cl=(v,m)=>Math.max(-m,Math.min(m,v)),[c0,c1]=V.c,p0=c0.w.g.position,p1=c1.w.g.position,d=Math.hypot(p0.x-p1.x,p0.z-p1.z),go=c0.w.t0!==null&&c1.w.t0!==null;
 V.bd=c0.w.done&&c1.w.done?V.bd+dt:0;V.t+=dt;
 if(!go||V.bd>30)V.on=0;else if(!V.on&&d<3.2){V.on=1;V.sp=V.r()<.5?0:1;cvTurn(V)}else if(V.on&&d>4.2)V.on=0;
 if(V.on){if(V.pa>0){V.pa-=dt;if(V.pa<=0){V.sp^=1;cvTurn(V)}}else{V.tt-=dt;if(V.tt<=0){V.pa=.4+.6*V.r();cvCut(V.c[V.sp],V)}}}
 V.c.forEach((c,i)=>{const o=V.c[1-i],w=c.w,a=c.a,g=w.g,U=g.U,r=V.r,el=V.on&&cvEl(c);
  c.r=Math.max(0,Math.min(1,c.r+(el?dt:-dt)/.5));
  if(c.r<=0){if(c.on)cvOff(V,c);return}
  if(!c.on){c.on=1;a.busy=1}
  const wc=SS(c.r),sp=V.on&&V.sp===i&&V.pa<=0,pp=o.w.g.position,dx=pp.x-g.position.x,dz=pp.z-g.position.z,y=g.rotation.y,cy=Math.cos(y),sy=Math.sin(y),br=wrp(Math.atan2(dx,dz)-y),dist=Math.hypot(dx,dz);
  if(w.done){for(const q of[-1,1]){if(U.ag[q])U.ag[q].rotation.x=0;if(U.eb&&U.eb[q])U.eb[q].rotation.x=0}U.hd.rotation.set(-(w.o.look||0),0,0);spineRest(U)}
  /* gaze */
  if(!c.av&&!sp&&V.on&&V.t>=c.na){c.av={t0:V.t,T:.5+.7*r(),s:r()<.5?-1:1,p:.05};c.na=V.t+c.av.T+2.5+3.5*r()}
  let gy=cl(br,1),gp=0;if(c.av){const u=(V.t-c.av.t0)/c.av.T;if(u>=1)c.av=null;else{const e=IDD(u);gy+=c.av.s*(c.av.p>.07?.3:.25)*e;gp=-c.av.p*e}}
  spr(c.gy,gy,.1,dt);spr(c.gp,gp,.1,dt);
  /* gesture unit */
  if(c.u&&!el)cvCut(c,V);
  if(!c.u&&sp&&el&&V.t>=c.gap&&(w.done||w.st.k!=="t")){const n=1+(r()*3|0),P=.45+.45*r(),ds=.18+.12*r(),Tp=.25+.15*r(),Th=.2+.4*r(),Tr=.3+.2*r();let q=(dx*cy-dz*sy)>=0?1:-1;if(w.o.tape&&q>0)q=-1;
   c.q=q;c.s0=-(.55+.45*r())*Math.max(.45,Math.min(1,(dist-.5)/.8));c.f0=.9+.6*r();c.u={t0:V.t,Tp,n,P,ds,Tr,ta:V.t+Tp+(n-1)*P+ds+Th,e0:1,A:.12+.13*r()};
   const na=.06+.06*r();for(let k=0;k<n;k++)if(k===0||r()<.6)c.ns.push({t0:V.t+Tp+k*P+ds/2+(r()*2-1)*.08-.17,T:.34,a:na})}
  let e=0,st=0;const u=c.u;if(u){const tp=V.t-u.t0;if(V.t<u.ta){e=SS(tp/u.Tp);const ts=tp-u.Tp;if(ts>=0){const k=Math.floor(ts/u.P);if(k<u.n){const q2=ts-k*u.P;if(q2<u.ds)st=Math.sin(Math.PI*q2/u.ds)}}}else{const rt=(V.t-u.ta)/u.Tr;if(rt>=1){c.u=null;c.gap=V.t+.8+1.7*r()}else e=u.e0*(1-SS(rt))}}
  spr(c.ws,e,.08,dt);spr(c.sk,u?u.A*st:0,.06,dt);
  if(V.on&&!sp&&V.pa<=0&&V.t>=c.nn){c.ns.push({t0:V.t,T:.5,a:.1});c.nn=V.t+1.5+2.5*r()}
  let nod=0;for(let k=c.ns.length-1;k>=0;k--){const n=c.ns[k],u2=(V.t-n.t0)/n.T;if(u2>=1)c.ns.splice(k,1);else if(u2>0)nod+=n.a*IDE(u2)}
  /* apply */
  const ga=Math.abs(c.gy.x),gs=c.gy.x<0?-1:1,gH=Math.min(1,.75*Math.min(ga,.52)+(ga>.52?.6*(ga-.52):0))*gs,gT=Math.min(.45,ga>.52?.3*(ga-.52):0)*gs,hd=U.hd.rotation;
  hd.y=cl(hd.y+gH*wc,Math.max(1.1,Math.abs(hd.y)));hd.x+=(nod+c.gp.x)*wc;addChestYaw(U,gT*wc,.45);
  const wg=Math.max(0,Math.min(1,c.ws.x))*wc,q=c.q;let hp=null;
  if(wg>.004&&U.ag[q]&&U.eb[q]){const sT=c.s0+c.sk.x,fT=Math.max(.2,c.f0-.8*c.sk.x);U.ag[q].rotation.x=U.ag[q].rotation.x*(1-wg)+sT*wg;U.eb[q].rotation.x=U.eb[q].rotation.x*(1-wg)-fT*wg;
   const th=U.ag[q].rotation.x,fl=-U.eb[q].rotation.x,ye=-.235*Math.cos(th),ze=-.235*Math.sin(th),yh=ye-.425*Math.cos(th-fl),zh=ze-.425*Math.sin(th-fl),xq=q*.29,wd=(x,yy,z)=>[x*cy+z*sy,yy,-x*sy+z*cy];
   if(Math.hypot(xq,zh)>.4&&wg>.02){const e2=wd(xq,1.47+ye,ze),h2=wd(xq,1.47+yh,zh);hp=[...ring(.05,e2[1],e2[0],e2[2],6),...ring(.06,h2[1],h2[0],h2[2],6)]}}
  const had=!!w.xo;w.xo=hp?Object.assign({},w.o,{pt:{sh:hp}}):null;if(w.done&&(hp||had))shadowAt(w.fx,w.fz,w,w.xo);
  need=Math.max(need,1)});
}
```

## greet() (dead since r81)

```
function greet(g,o,x,z){const a=idle(g,o,0);a.q8=1;const sg=new T.Group();W.add(sg);ID.gr={a,g,o,k:1,sg,x,z,t0:null,w0:null,q:1,th:g.rotation.y,hy:0,done:0};shadowAt(x,z,ID.gr)}
```

## grStep()

```
function grStep(now,dt){const G=ID.gr;if(!G||G.done)return;const rm=RM.matches,a=G.a,U=G.g.U,n=(WK&&WK.g&&WK.g.position)||{x:G.x,z:G.z+1},c=Math.cos(G.th),s=Math.sin(G.th);
 if(G.t0===null){
  if(rm){if(G.w0===null)G.w0=now;if(now-G.w0<2500)return}
  else if(!WK||WK.done||WK.t0===null||Math.hypot(n.x-G.x,n.z-G.z)>4.6)return;
  G.t0=now;a.busy=1;G.q=((n.x-G.x)*c-(n.z-G.z)*s)>=0?1:-1}
 const t=(now-G.t0)/1000,T=rm?7:3.5,q=G.q;
 if(t>=T){idRest(a);a.busy=0;a.nx=now+8000+ID.r()*17000;shadowAt(G.x,G.z,G);G.done=1;need=Math.max(need,1);return}
 const up=rm?2.6:.7,dn=rm?2.6:.8,e=SS(t/up)*(1-SS((t-(T-dn))/dn)),an=-2*e,bz=q*(.45+(rm?0:.3*Math.sin(2*Math.PI*1.5*t)))*e;
 U.ag[q].rotation.set(an,0,bz);
 const hx=Math.atan2(n.x-G.x,n.z-G.z);let tg=Math.atan2(Math.sin(hx-G.th),Math.cos(hx-G.th));tg=Math.max(-1,Math.min(1,tg))*Math.min(1,e*2.5);
 G.hy+=(tg-G.hy)*(1-Math.exp(-dt*(rm?2:8)));U.hd.rotation.y=G.hy;
 const L=.68,hl=[q*.25+L*Math.sin(bz),1.47-L*Math.cos(bz)*Math.cos(an),-L*Math.cos(bz)*Math.sin(an)],sl=[q*.25,1.47,0],wd=p=>[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c],p0=wd(sl),p1=wd(hl);
 shadowAt(G.x,G.z,G,Object.assign({},G.o,{pt:{sh:[...ring(.05,p0[1]+.02,p0[0],p0[2],6),...ring(.06,p1[1],p1[0],p1[2],6)]}}));need=Math.max(need,1)}
```

## const hx=c=>

```
const hx=c=>"#"+c.toString(16).padStart(6,"0");
```

## const avt=()=>

```
const avt=()=>'<svg class="av" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e9e4d6" stroke="#1c1c1a" stroke-width="1.5"/><circle cx="16.4" cy="10.8" r="1.7" fill="'+hx(PROT.hair)+'"/><circle cx="12" cy="9" r="3.6" fill="'+hx(PROT.skin)+'"/><path d="M8.3 8.8c0-2.6 1.5-4 3.7-4s3.7 1.4 3.7 4c-.9-1.4-2.2-2-3.7-2s-2.8.6-3.7 2z" fill="'+hx(PROT.hair)+'"/><path d="M5 20c1-5 4-6.5 7-6.5s6 1.5 7 6.5z" fill="'+hx(PROT.shirt)+'"/></svg>';
```

## settled()

```
const settled=(s,e1,e2)=>Math.abs(s.x)<e1&&Math.abs(s.v)<e2;

```

## mirror/puddle variants (PUDDLE/RAIN=0)

```
 if(PUDDLE){/* r84 RAIN: the four r83 decals (two dark rings + two small blue-grey stains) are gone; only ONE subtle darker wet rim stays round the main puddle */
  if(RAIN)wet(bl(1.16,1.3),d.d,0,0x14181c,.2,.03);
  else{wet(bl(1.38,2.1),d.d,0,0x1a1410,.12,.026);wet(bl(1.16,1.3),d.d,0,0x1a1410,.2,.03);
  wet(bl(.3,.4),d.d-6.5,-3.6,0x4b5d68,.6,.03);wet(bl(.22,2.2),px+2.2,3.4,0x4b5d68,.6,.03)}}
 else{const mf=new T.Mesh(new T.PlaneGeometry(MW+.24,MH+.24),bas(0x3d2f22));mf.rotation.x=-Math.PI/2;add(mf,d.d,.03,0)}

```

## mirror hypothesis text

```
hyp:PUDDLE?"El terreny és pla; l’aigua del bassal és quieta i forma una superfície plana i horitzontal; la persona i el campanar són perpendiculars al terra; la persona, el bassal i el campanar són en un mateix pla; el raig de llum es reflecteix amb angle d’incidència igual a l’angle de reflexió.":"El terreny és pla; la persona i el campanar són perpendiculars al terra; la persona, el mirall i el campanar són en un mateix pla; el raig de llum es reflecteix amb angle d’incidència igual a l’angle de reflexió.",
```
