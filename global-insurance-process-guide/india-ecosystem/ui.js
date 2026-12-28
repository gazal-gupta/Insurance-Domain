(function(){const m=location.hash.match(/^#to=(index|deep|tools|calc|rfp)(?:-(.+))?$/);if(m){const pg=m[1]+'.html';const tgt=pg+(m[2]?'#'+m[2]:'');if(!location.pathname.endsWith('/'+pg)||m[2])location.replace(tgt)}})();
/* Shared visual layer: icon set, section badges, and one drawn infographic per page. */
{
const I={
shield:'<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
car:'<path d="M3 15l2-5.5A2 2 0 0 1 6.9 8h10.2a2 2 0 0 1 1.9 1.5L21 15v3H3z"/><path d="M6 18v2M18 18v2M3 15h18"/><circle cx="7" cy="15" r=".6"/><circle cx="17" cy="15" r=".6"/>',
bike:'<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M5.5 16.5L9 9h5l4.5 7.5M9 9l3 7.5M13 6h3l-2 3"/>',
truck:'<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
fire:'<path d="M12 21c-3.9 0-6.5-2.7-6.5-6 0-3.6 3-5.6 3.5-9 2 1.5 3 3.1 3 5 1-1 1.6-2.1 1.6-3.6 2.5 2 4.4 4.6 4.4 7.6 0 3.3-2.6 6-6 6z"/>',
heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.1c2.7.4 4.5 2.8 4.5 5.9"/>',
ship:'<path d="M3 15l2 5h14l2-5z"/><path d="M6 15V9h12v6M12 4v5M9 6.5h6"/>',
gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
bank:'<path d="M3 9.5L12 4l9 5.5z"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18"/>',
scale:'<path d="M12 3v17M7 20h10M4 7h16M12 5l0 2"/><path d="M4 7l-2.5 6h5zM20 7l-2.5 6h5z"/><path d="M1.5 13a2.5 2.5 0 0 0 5 0M17.5 13a2.5 2.5 0 0 0 5 0"/>',
hand:'<path d="M2 11l4-4 4 2 3-2 3 .5 6 4.5"/><path d="M6 7l-4 4 6.5 6.5 1.5-1 2 2 1.5-1 2 1 4.5-5.5"/><path d="M10 9l3 3"/>',
chart:'<path d="M4 20V4M4 20h16"/><rect x="7" y="11" width="3" height="6" rx="1"/><rect x="12" y="7" width="3" height="10" rx="1"/><rect x="17" y="13" width="3" height="4" rx="1"/>',
server:'<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
plug:'<path d="M9 3v5M15 3v5M7 8h10v3.5a5 5 0 0 1-10 0zM12 16.5V21"/>',
rupee:'<path d="M7 4h10M7 8.5h10M8.5 4c4.7 0 6 2.3 6 4.5S13 13 8 13l7.5 7.5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
flag:'<path d="M5 21V4M5 4h12l-2.5 4.2L17 12.5H5"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.8 2.8L16 9.5"/>',
alert:'<path d="M12 3.5l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/>',
doc:'<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5M9 12.5h7M9 16.5h7"/>',
pin:'<path d="M12 21.5s-6.5-6.2-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11.5-6.5 11.5z"/><circle cx="12" cy="10" r="2.3"/>',
layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
door:'<path d="M4 21h16M6 21V3h9v18"/><path d="M15 5l4 1.5V21M12 12h.01"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.2 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.2 6.1-.9z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.3 3.2 14.7 0 18M12 3c-3.2 3.3-3.2 14.7 0 18"/>',
route:'<circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="5.5" r="2"/><path d="M8 18.5h7.5a3.25 3.25 0 0 0 0-6.5h-7a3.25 3.25 0 0 1 0-6.5H16"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
play:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M10 8v5l4.5-2.5zM8 21h8M12 17v4"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/>',
coins:'<ellipse cx="9" cy="6.5" rx="6" ry="2.5"/><path d="M3 6.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/><path d="M9 16c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/><path d="M9 16v-2.7"/>',
eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
spark:'<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
building:'<path d="M4 21V7.5L10 4v17M10 21V9h10v12M2 21h20"/><path d="M13 12.5h1.5M16.5 12.5H18M13 16.5h1.5M16.5 16.5H18M6.5 10h1M6.5 14h1"/>',
mega:'<path d="M3 10v4h3l7 4V6l-7 4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
cross:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7.5v9M7.5 12h9"/>',
map:'<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
bolt:'<path d="M13 2.5L4.5 14H11l-1 7.5L18.5 10H12z"/>',
puzzle:'<path d="M4 8h3.5a2.5 2.5 0 1 1 5 0H16v3.5a2.5 2.5 0 1 1 0 5V20H4v-3.5a2.5 2.5 0 1 0 0-5z"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
umbrella:'<path d="M2.5 12a9.5 9.5 0 0 1 19 0z"/><path d="M12 12v6.5a2 2 0 0 0 4 0M12 2.5V4"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
};
const ico=(n,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||I.target}</svg>`;
window.ICO=ico;
const page=(location.pathname.match(/(\w+)\.html$/)||[,'index'])[1];
const SEC={takeaways:'star',architecture:'layers',flows:'route',corrections:'alert',
inv:'coins',gov:'scale',griev:'mega',repo:'doc',db:'lock',infra:'link',bank:'bank',brok:'hand',agg:'globe',emb:'plug',corp:'users',pub:'building',life:'heart',sahi:'cross',gen:'shield',dig:'phone',re:'umbrella',pas:'server',uw:'search',clm:'doc',tpa:'cross',surv:'eye',tech:'gear',data:'spark',cons:'compass',
glance:'compass',score:'chart',arch:'layers',process:'route',profiles:'users',
lane:'route',map:'map',side:'list',select:'flag',rails:'link',sources:'doc',
results:'chart',setup:'gear',weights:'scale',scores:'list',profile:'compass',sens:'bolt',value:'coins',method:'doc',
bank_rfp:'list',demo:'play',anchors:'scale',eval:'chart'};
const secIcon=id=>page==='rfp'&&id==='bank'?'list':(page==='rfp'&&id==='process'?'route':SEC[id]);
const CRI={'Indian regulatory fit':'scale','Speed to first products':'bolt','Business-led configuration':'puzzle','Partner and API ecosystem':'plug','Indian general insurance references':'users','Implementation partners in India':'hand','Scale at high volume':'server','Five-year cost':'rupee','Lock-in and exit':'door','Commercial and specialty depth':'building'};
const PAGEI={'index.html':'map','deep.html':'users','tools.html':'layers','calc.html':'chart','rfp.html':'list'};
function deco(){
 document.querySelectorAll('main section[id] > h2:first-child:not([data-u]), main section[id] > h2:not([data-u])').forEach(h=>{const n=secIcon(h.parentElement.id);if(!n)return;h.dataset.u=1;h.insertAdjacentHTML('afterbegin',`<span class="hi">${ico(n,'')}</span>`)});
 document.querySelectorAll('nav.scroll a:not([data-u])').forEach(a=>{a.dataset.u=1;const h=a.getAttribute('href')||'';const n=h.startsWith('#')?secIcon(h.slice(1)):h.startsWith('http')?'link':PAGEI[h.split('#')[0]];if(n)a.insertAdjacentHTML('afterbegin',ico(n))});
 document.querySelectorAll('.q .pill:not(.must):not([data-u])').forEach(p=>{p.dataset.u=1;const n=CRI[p.textContent.trim()];if(n)p.insertAdjacentHTML('afterbegin',ico(n))});
 const VI={tools:['check','alert','layers'],rfp:['search','play','scale']}[page];
 if(VI)document.querySelectorAll('.verdict>div:not([data-u])').forEach((d,i)=>{d.dataset.u=1;d.insertAdjacentHTML('afterbegin',`<span class="ix">${ico(VI[i%VI.length],'')}</span>`)});
}
/* ---------- drawn pictures ---------- */
const s0=v=>String(v).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const txt=(x,y,s,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${s}" font-weight="${o.w||700}" fill="${o.c||'var(--ink)'}"${o.op?` opacity="${o.op}"`:''}>${s0(t)}</text>`;
const icoAt=(n,x,y,r=17,bg='var(--ink)',fg='var(--bg)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g transform="translate(${x-r*.62},${y-r*.62}) scale(${r*1.24/24})" fill="none" stroke="${fg}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${I[n]}</g>`;
function blob(cx,cy,rx,ry,seed){let d='';const k=48;for(let i=0;i<=k;i++){const a=i/k*Math.PI*2,w=1+.09*Math.sin(a*3+seed)+.05*Math.cos(a*5+seed*2);const x=cx+Math.cos(a)*rx*w,y=cy+Math.sin(a)*ry*w;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return d+'Z'}
function island(cx,cy,rx,ry,seed,icon,name,sub,big){const p=blob(cx,cy,rx,ry,seed);
 return `<path d="${p}" transform="translate(5 8)" fill="var(--shade)"/><path d="${p}" fill="var(--land)" stroke="var(--brn)" stroke-width="1.6"/><path d="${blob(cx,cy,rx*.78,ry*.7,seed+1)}" fill="none" stroke="var(--brn)" stroke-opacity=".45" stroke-dasharray="3 4"/>`+
 icoAt(icon,cx,cy-ry*.38,big?20:15,big?'var(--acc)':'var(--ink)')+txt(cx,cy+ry*.2+4,big?17:14,name)+(sub?txt(cx,cy+ry*.2+(big?24:21),13,sub,{w:400,c:'var(--mut)'}):'')}
function seaBg(w,h){let c='';for(let i=0;i<7;i++){const y=30+i*(h-40)/6;c+=`<path d="M0 ${y} C ${w*.25} ${y-18}, ${w*.4} ${y+20}, ${w*.6} ${y} S ${w*.9} ${y-16}, ${w} ${y}" fill="none" stroke="var(--sea2)" stroke-width="1.3"/>`}
 return `<rect width="${w}" height="${h}" rx="20" fill="var(--sea)"/>${c}`}
const route=(d,lab,lx,ly,dash='7 6',col='var(--acc)')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="${dash}" stroke-linecap="round" marker-end="url(#ar${col===`var(--acc)`?'m':'b'})"/>`+(lab?`<g><rect x="${lx-lab.length*3.9-8}" y="${ly-15}" width="${lab.length*7.8+16}" height="22" rx="11" fill="var(--pan)" stroke="${col}"/>${txt(lx,ly,13,lab,{c:col})}</g>`:'');
const defs=`<defs><marker id="arm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker><marker id="arb" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--brn)"/></marker></defs>`;
function heroIndex(){const W=600,H=460;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the Indian insurance ecosystem: customers buy through distribution, insurers carry the risk and cede part to reinsurers, pay claims through health services, run on technology, and answer to the regulator and shared rails.">${defs}${seaBg(W,H)}
 ${route('M112 352 C 100 335, 100 325, 104 312','premium',62,338)}
 ${route('M175 250 C 215 245, 230 240, 245 236','',0,0)}
 ${route('M372 222 C 410 222, 425 226, 438 232','cessions',405,206)}
 ${route('M362 280 C 400 315, 420 335, 434 350','claims',430,312)}
 ${route('M296 356 C 297 330, 298 315, 299 304','',0,0,'2 6','var(--brn)')}
 ${route('M150 130 C 200 160, 230 175, 250 190','',0,0,'2 6','var(--brn)')}
 ${route('M470 120 C 420 150, 380 170, 350 188','capital',430,150,'2 6','var(--brn)')}
 ${island(300,236,88,66,1,'shield','Insurers','about 70 carriers',1)}
 ${island(118,98,104,58,2,'scale','Regulator and rails','IRDAI, CKYC, Vahan, NHCX')}
 ${island(490,86,96,52,3,'coins','Capital','investors, promoters')}
 ${island(112,250,90,56,4,'hand','Distribution','banks, agents, brokers')}
 ${island(502,252,90,54,5,'umbrella','Reinsurers','GIC Re and others')}
 ${island(118,398,72,44,6,'users','Customers','',0)}
 ${island(292,404,92,46,7,'server','Technology','platforms, data, AI')}
 ${island(494,394,88,48,8,'cross','Health services','TPAs, hospitals')}
 </svg><p class="cap">Simplified map of the groups on this page. Pink routes carry money and risk; brown dotted lines carry rules, capital and systems.</p>`}
function heroDeep(){const D=[['spark','Greenfield insurer',['InsureMO',74],['TCS BaNCS',71]],['building','Mid-size insurer',['TCS BaNCS',76],['Duck Creek',74]],['bank','Large insurer',['TCS BaNCS',79],['Duck Creek',75]],['ship','Specialty-led insurer',['TCS BaNCS',76],['Duck Creek',76]]];
 return `<div class="dc4">${D.map(([i,n,a,b])=>`<div><h4><span class="ix">${ico(i,'')}</span>${n}</h4>${[a,b].map((x,j)=>`<div class="bar${j?'':' lead1'}"><span>${x[0]}</span><i><span style="width:${x[1]}%"></span></i><b>${x[1]}</b></div>`).join('')}<p class="gap">Gap ${a[1]-b[1]} points: too close to call</p></div>`).join('')}</div><p class="cap">Score out of 100 on the scorecard's starting weights. Every gap is under 5 points, so the scripted demo decides.</p>`}
function heroTools(){const W=600,H=430;const N=[['puzzle','Product'],['globe','Quote'],['search','Underwrite'],['doc','Issue'],['rupee','Billing'],['route','Endorse, renew'],['alert','Claims'],['umbrella','Reinsurance'],['chart','Finance'],['flag','Reporting']];
 const pos=N.map((_,i)=>i<5?[70+i*115,120]:[530-(i-5)*115,300]);
 const d=`M${pos[0][0]} ${pos[0][1]} `+pos.slice(1,5).map(p=>`L${p[0]} ${p[1]}`).join(' ')+` C 610 120, 610 300, ${pos[5][0]} ${pos[5][1]} `+pos.slice(6).map(p=>`L${p[0]} ${p[1]}`).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="One policy and one claim travel through ten steps: product, quote, underwriting, issue, billing, endorsement and renewal, claims, reinsurance, finance and reporting.">${defs}${seaBg(W,H)}
 <path d="${blob(300,210,285,175,2)}" transform="translate(6 9)" fill="var(--shade)"/><path d="${blob(300,210,285,175,2)}" fill="var(--land)" stroke="var(--brn)" stroke-width="1.6"/>
 <path d="${d}" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 7"/>
 ${pos.map((p,i)=>icoAt(N[i][0],p[0],p[1],22,i===6?'var(--acc)':'var(--ink)')+`<circle cx="${p[0]+17}" cy="${p[1]-17}" r="10" fill="var(--pan)" stroke="var(--ink)"/>`+txt(p[0]+17,p[1]-13,12,i+1)+txt(p[0],p[1]+42,14,N[i][1])).join('')}
 ${txt(300,214,15,'Seven platforms, one route',{c:'var(--brn)'})}${txt(300,234,13,'which module does the work at each stop',{w:400,c:'var(--mut)'})}
 </svg><p class="cap">The route this page follows. Each stop maps to a row in the module map below.</p>`}
function heroRfp(){const W=600,H=250;const G=[[2,'A','Weights signed'],[12,'B','Live demo'],[18,'C','Proof of concept'],[22,'D','Board']];const S=[1,4,6,6,8,10,13,20];
 const x=w=>40+(w-1)/21*520;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="RFP route over 22 weeks with four gates: weights signed in week 2, live demo by week 12, proof of concept by week 18 and board approval in week 22.">${seaBg(W,H)}
 <path d="M30 150 C 140 120, 220 175, 320 145 S 500 125, 575 150" fill="none" stroke="var(--land)" stroke-width="30" stroke-linecap="round"/>
 <path d="M30 150 C 140 120, 220 175, 320 145 S 500 125, 575 150" fill="none" stroke="var(--acc)" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"/>
 ${[1,6,11,16,22].map(w=>txt(x(w),222,13,'Week '+w,{w:600,c:'var(--ink)'})).join('')}
 ${G.map(([w,l,n],i)=>{const X=x(w),Y=150-(i%2?72:84);return `<path d="M${X} ${Y+22} L${X} 140" stroke="var(--ink)" stroke-width="2"/><rect x="${X-16}" y="${Y-16}" width="32" height="32" rx="5" transform="rotate(45 ${X} ${Y})" fill="var(--acc)"/>${txt(X,Y+5,15,l,{c:'#fff'})}${txt(X,Y-26,13,n)}`}).join('')}
 ${S.map(w=>`<circle cx="${x(w)}" cy="150" r="6" fill="var(--pan)" stroke="var(--ink)" stroke-width="2"/>`).join('')}
 </svg>`}
function hero(html){const h=document.querySelector('header');const h1=h&&h.querySelector('h1');if(!h1||h.querySelector('.hero'))return;
 const box=document.createElement('div');box.className='hero';const tx=document.createElement('div');tx.className='hx';
 h1.before(box);box.append(tx);let n=h1;const mv=[];while(n&&(n===h1||n.matches?.('p.lead'))){mv.push(n);n=n.nextElementSibling}mv.forEach(e=>tx.append(e));
 const hp=document.createElement('div');hp.className='hp';hp.innerHTML=html;box.append(hp);return hp}
try{
 if(page==='index')hero(heroIndex());
 else if(page==='deep')hero(heroDeep());
 else if(page==='tools')hero(heroTools());
 else if(page==='rfp'){const hp=hero(heroRfp());if(hp)hp.insertAdjacentHTML('beforeend',`<div class="stats">${[[61,'questions, each tied to a criterion'],[29,'must-haves that can fail a vendor'],[9,'scripted demos on your data'],[22,'weeks from scope to board']].map(([b,t])=>`<div><b>${b}</b>${t}</div>`).join('')}</div>`)}
}catch(e){console.error(e)}
deco();
let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;deco()})}).observe(document.body,{childList:true,subtree:true});
}
