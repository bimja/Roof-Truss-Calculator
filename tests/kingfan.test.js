// King Post w/ Struts (Fan) – run: python3 -m http.server 8765 (repo root), then node tests/kingfan.test.js
const p=require('puppeteer-core');(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:8765/index.html';let nf=0;const ok=(n,c,x)=>{if(!c)nf++;console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' -> '+x:''))};const near=(a,b,t=0.002)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));
const go=async q=>{await pg.goto(U+q);await pg.evaluate(()=>localStorage.clear());await pg.goto(U+q)};
await go('');
// dropdown option directly after King Post
const dd=await pg.evaluate(()=>{const o=[...$('ttype').options];const i=o.findIndex(x=>x.value==='king');return {next:o[i+1]&&o[i+1].value,label:o[i+1]&&o[i+1].textContent}});
ok('dropdown: kingfan option follows King Post',dd.next==='kingfan',JSON.stringify(dd));ok('dropdown label',/King Post w\/ Struts \(Fan\)/.test(dd.label||''),dd.label);
// URL param selects it; geometry, solver, forces
await go('?ttype=kingfan&span=20');
const st=await pg.evaluate(()=>{const o=_truss,m=o.model,S=20,H=S/2,tp=0.5;
 const nodes=m.nodes.map(n=>({x:n.x,y:n.y,k:n.keys.join('/')}));
 const has=(x,y)=>nodes.some(n=>Math.abs(n.x-x)<1e-6&&Math.abs(n.y-y)<1e-6);
 const els=o.G.els.map((e,q)=>({lab:e.m.lab,ty:e.m.ty,L:e.Lft,G:e.N,W:o.Wd.els[q].N,i:e.m.i,j:e.m.j}));
 const bc=m.nodes.findIndex(n=>n.keys.includes('BC'));
 const jointBC=els.filter(e=>e.i===bc||e.j===bc).map(e=>e.lab).sort();
 const l=els.find(e=>e.lab==='Strut L'),r=els.find(e=>e.lab==='Strut R');
 return {ttype:$('ttype').value,nStruct:nodes.filter(n=>!/O[LR]/.test(n.k)).length,nAll:nodes.length,
  geom:{heelL:has(0,0),heelR:has(S,0),bc:has(H,0),tl:has(S/4,tp*S/4),tr:has(3*S/4,tp*S/4),peak:has(H,tp*H)},
  nMemStruct:els.filter(e=>!/Overhang/.test(e.lab)).length,nMem:els.length,
  tc:els.filter(e=>e.ty==='TC'&&!/Overhang/.test(e.lab)).map(e=>+e.L.toFixed(4)),bcL:els.filter(e=>e.ty==='BC').map(e=>e.L),
  webs:els.filter(e=>e.ty==='W').map(e=>({lab:e.lab,L:+e.L.toFixed(4),G:e.G,W:e.W})),jointBC,sym:Math.abs(l.G-r.G)<1e-6&&Math.abs(l.W-r.W)<1e-6,
  res:Math.max(o.G.maxRes,o.Wd.maxRes),sumR:o.G.R[o.G.ia*3+1]+o.G.R[o.G.ie*3+1],ap:-o.G.sumFy,sumW:o.Wd.R[o.Wd.ia*3+1]+o.Wd.R[o.Wd.ie*3+1],apW:-o.Wd.sumFy,
  members:$('members').innerText,check:$('check').innerText,joints:$('joints').innerText,msgs:$('msgs').innerText,
  svgLines:document.querySelectorAll('#diagram line').length,svgLabels:[...document.querySelectorAll('#diagram text')].map(t=>t.textContent).filter(t=>/^J\d+$/.test(t)).length,unstable:/unstable/.test($('joints').innerText)}});
ok('URL ?ttype=kingfan selects the option',st.ttype==='kingfan');
ok('geometry nodes: heels, BC centre (S/2,0), TC midpoints (S/4),(3S/4), peak',Object.values(st.geom).every(Boolean),JSON.stringify(st.geom));
ok('6 structural nodes (+2 overhang tips = 8)',st.nStruct===6&&st.nAll===8,st.nStruct+'/'+st.nAll);
ok('9 structural members: 4 TC panels + 2 BC panels + king post + 2 struts (+2 overhangs = 11)',st.nMemStruct===9&&st.nMem===11,st.nMemStruct+'/'+st.nMem);
ok('TC panel = half of one side slope (S/4 horizontal)',st.tc.length===4&&st.tc.every(L=>near(L,Math.hypot(5,2.5))),st.tc.join(','));
ok('BC panels = S/2',st.bcL.length===2&&st.bcL.every(L=>near(L,10)),st.bcL.join(','));
const kp=st.webs.find(w=>w.lab==='King post'),sl=st.webs.find(w=>w.lab==='Strut L'),sr=st.webs.find(w=>w.lab==='Strut R');
ok('3 webs: King post (vertical, 5 ft) + Strut L/R',st.webs.length===3&&kp&&sl&&sr&&near(kp.L,5),JSON.stringify(st.webs.map(w=>w.lab+' '+w.L)));
ok('struts run BC centre -> TC midpoints (length = TC panel)',sl&&sr&&near(sl.L,Math.hypot(5,2.5))&&near(sr.L,Math.hypot(5,2.5)));
ok('gravity: struts in compression, king post in tension',sl.G<0&&sr.G<0&&kp.G>0,'strut '+sl.G.toFixed(0)+', king '+kp.G.toFixed(0));
ok('wind uplift 0.6D+0.6W: struts in tension, king post in compression',sl.W>0&&sr.W>0&&kp.W<0,'strut '+sl.W.toFixed(0)+', king '+kp.W.toFixed(0));
ok('symmetric L/R strut forces',st.sym);
ok('solver stable, joint equilibrium',!st.unstable&&st.res<1e-6,st.res.toExponential(1));
ok('reactions balance applied load (gravity & wind)',near(st.sumR,st.ap,1e-6)&&near(st.sumW,st.apW,1e-6),st.sumR.toFixed(1)+' / '+st.ap.toFixed(1));
ok('bottom-centre joint connects 2 BC + king post + 2 struts',st.jointBC.join('|')==='Bottom chord|Bottom chord|King post|Strut L|Strut R',st.jointBC.join('|'));
ok('joint table lists bottom-centre joint (2 BC + king post + struts)',/Bottom chord: [+−]\d+ \/ [+−]\d+\nBottom chord: [+−]\d+ \/ [+−]\d+\nKing post: \+\d+ \/ −\d+\nStrut L: −\d+ \/ \+\d+\nStrut R: −\d+ \/ \+\d+/.test(st.joints));
ok('takeoff lists King post, Strut L, Strut R as 2x4 webs',/King post\tW\t2×4/.test(st.members)&&/Strut L\tW\t2×4/.test(st.members)&&/Strut R\tW\t2×4/.test(st.members));
const tcp=(st.check.match(/Top chord panel L[^\t]*\t([\d.]+) ft/)||[])[1];
ok('TC check uses half-slope panel (5.59 ft at 20 ft span, 6/12)',near(+tcp,Math.hypot(5,2.5),0.002),tcp);
ok('BC compression check uses S/2 panel (10.00 ft)',/panel 10\.00 ft/.test(st.check));
ok('web compression table includes struts (gravity) and king post (wind)',/Strut L/.test(st.check)&&/Strut R/.test(st.check)&&/King post/.test(st.check));
ok('20 ft span: no long-panel note',!/Panel too long/.test(st.check+st.msgs));
ok('diagram draws members + labels all joints',st.svgLines>=9&&st.svgLabels===8,st.svgLines+' lines, '+st.svgLabels+' labels');
// compare with plain king: same reactions, longer TC panel for king
await go('?ttype=king&span=20');const king=await pg.evaluate(()=>({R:_truss.G.R[_truss.G.ia*3+1],chk:$('check').innerText}));
ok('same bearing reaction as plain king post (same loads)',near(king.R,st.sumR/2,1e-6),king.R.toFixed(1));
const tk=(king.chk.match(/Top chord panel L[^\t]*\t([\d.]+) ft/)||[])[1];ok('plain king TC panel is full side slope (11.18 ft) – fan halves it',near(+tk,Math.hypot(10,5),0.002),tk);
// default 30 ft span, 2x4 BC: BC panel 15 ft -> le/d 51.4 > 50 flagged like king
await go('?ttype=kingfan');const l30=await pg.evaluate(()=>({c:$('check').innerText,m:$('msgs').innerText}));
ok('30 ft span: long BC panel note (BC panel 15 ft, le/d 51.4 > 50)',/Panel too long for king post w\/ struts at this span/.test(l30.c)&&/Panel too long for king post w\/ struts/.test(l30.m)&&/51\.4 > 50/.test(l30.c));
await go('?ttype=king');ok('plain king note text unchanged',await pg.evaluate(()=>document.body.innerText.includes('Panel too long for king post at this span — use Fink or Queen post.')));
// raised heel uses the same heel layout as other types
await go('?ttype=kingfan&span=20&heel=12');const hl=await pg.evaluate(()=>({labs:_truss.G.els.map(e=>e.m.lab),res:_truss.G.maxRes,kp:_truss.G.els.find(e=>e.m.lab==='King post').N,s:_truss.G.els.find(e=>e.m.lab==='Strut L').N}));
ok('raised heel: heel verticals + heel diagonals added, stable',hl.labs.filter(l=>l==='Heel vertical').length===2&&hl.labs.includes('Heel diagonal L')&&hl.res<1e-6&&hl.kp>0&&hl.s<0);
// bracing: CLR + purlins drawn for kingfan
await go('?ttype=kingfan&span=20&bcBrace=clr&tcBrace=purlin&purlinSp=24');const br=await pg.evaluate(()=>({dash:document.querySelectorAll('#diagram line[stroke-dasharray="5 3"]').length,notes:$('bracing').innerText.includes('BCSI')}));
ok('bracing indicators drawn (purlins + CLR lines) and notes',br.dash>0&&br.notes,String(br.dash));
// save / load round trip
await go('?ttype=kingfan&span=22');await pg.evaluate(()=>{$('proj').value='FAN test';calculate()});
const s1=await pg.evaluate(()=>JSON.stringify(getState().inputs));await pg.click('#save');await pg.click('#reset');
ok('reset returns to fink',await pg.evaluate(()=>$('ttype').value==='fink'));
await pg.select('#loadSel','FAN test');await pg.click('#loadBtn');const s2=await pg.evaluate(()=>JSON.stringify(getState().inputs)+'|'+$('ttype').value);
ok('save/load restores kingfan design',s1+'|kingfan'===s2,s2.slice(-12));
await pg.reload();ok('autosave restores kingfan after refresh',await pg.evaluate(()=>$('ttype').value==='kingfan'&&$('span').value==='22'));
// print/PDF path recalculates without error
await pg.evaluate(()=>{window.print=()=>{};$('print').click();$('pdf').click()});ok('print/PDF recalculates kingfan',await pg.evaluate(()=>$('ttype').value==='kingfan'&&/Strut L/.test($('members').innerText)));
ok('no JS errors',errs.length===0,errs.join(';'));
console.log(nf?nf+' FAILED':'ALL PASS');await b.close();process.exit(nf?1:0)})();
