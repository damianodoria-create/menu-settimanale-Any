(()=>{
const $=s=>document.querySelector(s);
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)n.setAttribute(k,v)}n.append(...kids.flat().filter(x=>x!=null&&x!==false));return n};
let day=(new Date().getDay()+6)%7, tab='menu';
// stato: un record per giorno della settimana, più le ricette salvate
let S={days:{},saved:[]};
try{const l=JSON.parse(localStorage.getItem('menu2-v1'));if(l)S=l}catch(e){}
const D=()=>{const d=S.days[day]||(S.days[day]={});d.pick||={};d.vari||={};return d};
const results={},busy={},errs={};

/* salvataggio condiviso tra telefono e PC */
let ref=null,timer=null,dirty=false;
function save(){try{localStorage.setItem('menu2-v1',JSON.stringify(S))}catch(e){}dirty=true;clearTimeout(timer);timer=setTimeout(push,700)}
async function push(){if(!ref)return;try{dirty=false;await ref.set({json:JSON.stringify(S)});$('#sync').textContent='Salvato'}catch(e){dirty=true;$('#sync').textContent='Salvato solo su questo dispositivo'}}
async function connect(){
 if(!window.claude?.use)return;
 const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
 if(!db||!user){$('#sync').textContent='Salvato solo su questo dispositivo';return}
 try{const r=db.doc('data/users/'+await user.id()+'/menu/state');
  r.onSnapshot(s=>{ref=r;if(s.exists&&!dirty){try{S=JSON.parse(s.data().json);render()}catch(e){}}else if(dirty)push()},()=>{$('#sync').textContent='Sincronizzazione non riuscita'});
 }catch(e){$('#sync').textContent='Salvato solo su questo dispositivo'}
}

/* composizione */
const key=(m,it)=>m.id+'.'+it.id;
const picked=(m,it)=>{const n=it.n||1,p=(D().pick[key(m,it)]||[]).filter(x=>it.opts.includes(x));for(const o of it.opts){if(p.length>=n)break;if(!p.includes(o))p.push(o)}return p.slice(0,n)};
function lines(){
 const out=[];
 for(const m of DAYS[day][1]){
  const mode=m.items.find(i=>i.mode);
  for(const it of m.items){
   if(it.when&&picked(m,mode)[0]!==it.when)continue;
   out.push({m,it,k:key(m,it),ids:picked(m,it),at:m.id});
  }
 }
 // con l'avocado nell'insalata il condimento si dimezza
 for(const l of out)if(l.it.id==='olio'&&out.some(x=>x.at===l.at&&x.ids.includes('avo_c')))l.ids=['olio5'];
 return out;
}
function totals(ls){const t=[0,0,0,0];for(const l of ls)for(const id of l.ids)for(let i=0;i<4;i++)t[i]+=F[id][1+i];return t.map(Math.round)}
const variKind=l=>l.ids.includes('secca')||l.ids.includes('l_secca')?'secca':l.ids.some(i=>i==='verd'||i==='shir'||i==='passato')?'verd':null;
function text(l){const v=D().vari[l.k];return l.ids.map(id=>F[id][0]).join(' + ')+(v?' ('+v+')':'')}
const short=id=>({tis:'Tisana o tè verde',cicoria:'Tisana + cicoria',uovotonno:'Uovo e tonno',combi:'2 alimenti a scelta'}[id]||F[id][0]);
function choose(l,id){
 const n=l.it.n||1;let p=l.ids.slice();
 if(n===1)p=[id];else if(p.includes(id))return;else p=[...p.slice(1),id];
 D().pick[l.k]=p;save();render();
}
function itemView(l){
 if(l.it.mode)return el('div',{class:'item'},el('div',{class:'cat'},l.it.cat),el('div',{class:'chips'},l.it.opts.map(id=>el('button',{id:'c-'+l.k+'-'+id,class:l.ids.includes(id)?'on':'','aria-pressed':String(l.ids.includes(id)),onclick:()=>choose(l,id)},short(id)))));
 const d=D(),kind=variKind(l),kid='v-'+l.k,many=l.it.opts.length>8;
 return el('div',{class:'item'},
  el('div',{class:'cat'},l.it.cat),
  l.it.opts.length<2?null:many?el('select',{id:'s-'+l.k,'aria-label':l.it.cat,onchange:e=>choose(l,e.target.value)},l.it.opts.map(id=>el('option',{value:id,selected:l.ids[0]===id&&''},F[id][0]))):
   el('div',{class:'chips',role:'group','aria-label':l.it.cat},l.it.opts.map(id=>el('button',{id:'c-'+l.k+'-'+id,class:l.ids.includes(id)?'on':'','aria-pressed':String(l.ids.includes(id)),onclick:()=>choose(l,id)},short(id)))),
  el('div',{class:'qty'},text(l)),
  kind?el('input',{id:kid,list:'dl-'+kind,placeholder:'quale? (facoltativo)',value:d.vari[l.k]||'','aria-label':'Varietà per '+l.it.cat,onchange:e=>{d.vari[l.k]=e.target.value.trim();save();render()}}):null);
}

/* ricette */
const rkey=m=>day+'.'+m.id;
let sample=null,canSearch=false;
async function initSample(){if(!window.claude?.use)return;sample=await claude.use('sample');if(sample){try{canSearch=!!(await sample.limits()).webSearch}catch(e){}}render()}
function dishList(m,ls){return ls.filter(l=>l.at===m.id&&!l.it.mode&&!['nulla','nov'].includes(l.ids[0])).map(text)}
async function find(m){
 const k=rkey(m),list=dishList(m,lines());
 if(busy[k]||!list.length)return;
 busy[k]=true;errs[k]='';render();
 const wish=($('#w-'+m.id)?.value||'').trim();
 const prompt=`Cerca sul web ricette italiane per un pasto (${m.name.toLowerCase()}) composto ESATTAMENTE da questi ingredienti, pesati a crudo:
- ${list.join('\n- ')}
Regole tassative: non cambiare le quantità; non aggiungere ingredienti che apportano calorie (niente altro olio, burro, formaggio, panna, vino, zucchero, farina, pane); liberi spezie, erbe, aromi, aceto (non glassa di aceto balsamico), succo di limone, aglio e cipolla, poco sale, acqua. Cotture al vapore, al cartoccio, al forno, in padella antiaderente o stufate, senza parti bruciate; niente fritture. Niente bibite gassate, zuccherate o diet.
${wish?'Desiderio di chi cucina (rispettalo solo se non viola le regole): '+wish:''}
Rispondi SOLO con un array JSON di 3 elementi: [{"titolo":"","minuti":0,"ingredienti":["quantità e nome"],"passaggi":["..."],"url":"pagina web consultata a cui ti sei ispirato, oppure stringa vuota"}]`;
 try{
  const r=await sample(prompt,canSearch?{webSearch:true,cache:false}:{cache:false});
  const t=r.text,a=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1));
  results[k]={list,recipes:a.slice(0,3),sources:(r.sources||[]).slice(0,8),web:canSearch};
 }catch(e){errs[k]=e?.code==='rate_limited'?'Troppe richieste ravvicinate. Riprova tra qualche minuto.':e?.code==='not_granted'?'Per cercare serve il tuo consenso quando la pagina lo chiede.':'La ricerca non è riuscita. Premi di nuovo «Cerca ricette» o usa il link qui sopra.'}
 busy[k]=false;render();
}
const link=(u,t)=>/^https:\/\//.test(u||'')?el('a',{href:u,target:'_blank',rel:'noopener'},t):null;
function recipeView(r,list,onSave,saveLabel){
 return el('article',{class:'rec'},
  el('h3',{},String(r.titolo||'Ricetta')),
  el('div',{class:'small mut'},r.minuti?r.minuti+' minuti':''),
  el('div',{class:'small'},el('b',{},'Dosi del piano: '),list.join('; ')),
  el('details',{},el('summary',{},'Ingredienti e preparazione'),
   el('ul',{},[].concat(r.ingredienti||[]).map(x=>el('li',{},String(x)))),
   el('ol',{},[].concat(r.passaggi||[]).map(x=>el('li',{},String(x))))),
  el('div',{class:'row small',style:'margin-top:6px'},link(r.url,'Apri la fonte'),el('button',{onclick:onSave},saveLabel)));
}
function searchBlock(m,ls){
 const k=rkey(m),list=dishList(m,ls),res=results[k];
 const q=ls.filter(l=>l.at===m.id&&!['olio','acqua','ins','bev','mode'].includes(l.it.id)&&!['nulla','nov'].includes(l.ids[0])).map(l=>D().vari[l.k]||F[l.ids[0]][0].replace(/\(.*?\)|^\d+[–\d]* (g|tazze|tazza) (di )?/g,'').split(/[:,]/)[0]).join(' ');
 const stale=res&&res.list.join()!==list.join();
 return el('div',{class:'item'},
  el('div',{class:'row'},
   sample?el('input',{id:'w-'+m.id,placeholder:'voglia di… (facoltativo)','aria-label':'Preferenza per la ricetta'}):null,
   sample?el('button',{class:'on',disabled:busy[k]&&'',onclick:()=>find(m)},busy[k]?'Sto cercando, può volerci un minuto…':'Cerca ricette'):null,
   link('https://www.google.com/search?q='+encodeURIComponent('ricetta '+q),'Cerca su Google')),
  errs[k]?el('div',{class:'note'},errs[k]):null,
  stale?el('div',{class:'note'},'Hai cambiato la composizione: cerca di nuovo per avere ricette con le dosi attuali.'):null,
  res?[el('div',{class:'small mut'},(res.web?'Proposte di Claude dopo una ricerca online.':'La ricerca online non è disponibile qui: proposte di Claude senza fonti.')+' Controlla che non siano stati aggiunti ingredienti fuori piano.'),
   res.recipes.map(r=>recipeView(r,res.list,e=>{S.saved.unshift({r,list:res.list,meal:m.name});S.saved=S.saved.slice(0,60);save();e.target.textContent='Salvata';e.target.disabled=true},'Salva')),
   res.sources.length?el('details',{class:'small'},el('summary',{},'Pagine trovate'),el('ul',{},res.sources.map(s=>el('li',{},link(s.url,s.title||s.url))))):null]:null);
}

/* viste */
function summary(ls){
 const t=totals(ls),d=D(),meals=DAYS[day][1];
 const fr=ls.reduce((a,l)=>a+l.ids.filter(i=>i.startsWith('fr_')).length,0);
 const sar=(()=>{const keep=day;let c=0;for(day=0;day<7;day++)c+=lines().filter(l=>l.ids.includes('g_saraceno')).length;day=keep;return c})();
 return el('aside',{class:'side stack'},el('div',{class:'card'},
  el('h2',{},FULL[day]),
  el('div',{class:'big'},'≈ '+t[0]+' kcal'),
  el('div',{class:'macro'},['Proteine','Carboidrati','Grassi'].map((n,i)=>el('div',{},el('b',{},t[i+1]+' g'),el('span',{class:'small mut'},n)))),
  el('p',{class:'small mut'},'Stima indicativa: il piano non riporta questi valori.'),
  el('div',{class:fr>2?'note':'small'},'Porzioni di frutta: '+fr+' su un massimo di 2'+(fr>2?'. Cambia una scelta.':'')),
  sar>1?el('div',{class:'note'},'Grano saraceno scelto '+sar+' volte: il limite è 1.'):null,
  el('div',{class:'small'},'Acqua: almeno 1,5 litri.'),
  el('div',{class:'row',style:'margin-top:10px'},
   el('button',{onclick:e=>{const s=FULL[day]+'\n'+meals.map(m=>m.name+'\n'+dishList(m,ls).map(x=>'- '+x).join('\n')).join('\n');navigator.clipboard.writeText(s).then(()=>e.target.textContent='Copiato',()=>e.target.textContent='Copia non riuscita')}},'Copia il menu'),
   el('button',{onclick:()=>{delete S.days[day];save();render()}},'Ripristina il giorno'))));
}
function menuView(){
 const ls=lines();
 return el('div',{class:'grid'},summary(ls),el('div',{class:'stack'},
  DAYS[day][1].map(m=>el('section',{class:'card'},
   el('h2',{},m.name),
   m.free?el('p',{},m.free):null,
   ls.filter(l=>l.at===m.id).map(itemView),
   m.note?el('div',{class:'note'},m.note):null,
   m.free||m.id==='mattina'||m.id==='pomeriggio'?null:searchBlock(m,ls)))));
}
function savedView(){
 return el('div',{class:'stack',style:'margin-top:16px'},S.saved.length?S.saved.map((x,i)=>el('div',{},el('div',{class:'small mut'},x.meal),recipeView(x.r,x.list,()=>{S.saved.splice(i,1);save();render()},'Elimina'))):el('div',{class:'card'},'Non hai ancora salvato ricette. Nel menu premi «Cerca ricette» e poi «Salva».'));
}
function balanceView(){
 const keep=day,rows=[];
 for(let i=0;i<7;i++){day=i;rows.push([FULL[i],totals(lines())])}
 day=keep;
 const avg=[0,1,2,3].map(i=>Math.round(rows.reduce((a,r)=>a+r[1][i],0)/7));
 const tr=(n,t)=>el('tr',{},el('td',{},n),t.map(v=>el('td',{},String(v))));
 const vit=[['Vitamina C, folati, potassio','frutta (massimo 2 porzioni), verdure, peperoni crudi, limone'],['Vitamine A e K','spinaci, biete, coste, cicoria, radicchio, carote crude'],['Vitamine del gruppo B','cereali in chicco, farina di ceci, uova, pesce'],['Vitamina B12 e vitamina D','pesce, uova, latticini'],['Vitamina E e grassi insaturi','olio extravergine, frutta secca, avocado'],['Calcio','parmigiano, ricotta, feta, kefir'],['Ferro e zinco','pesce, uova, ceci, frutta secca'],['Omega 3 e iodio','pesce a pranzo tre volte a settimana']];
 return el('div',{class:'stack',style:'margin-top:16px'},
  el('section',{class:'card'},el('h2',{},'Settimana con le tue scelte'),el('p',{class:'small mut'},'Stime da valori medi degli alimenti. La cena libera del sabato non è conteggiata, quindi il sabato e la media risultano più bassi. Il piano non indica obiettivi numerici.'),
   el('div',{class:'tbl'},el('table',{},el('tr',{},['Giorno','kcal','Prot. g','Carb. g','Grassi g'].map(h=>el('th',{},h))),rows.map(r=>tr(...r)),tr('Media',avg)))),
  el('section',{class:'card'},el('h2',{},'Vitamine e minerali: da dove arrivano'),el('div',{class:'tbl'},el('table',{},vit.map(v=>el('tr',{},el('td',{class:'wrapc'},el('b',{},v[0])),el('td',{class:'wrapc'},v[1])))))),
  el('section',{class:'card'},el('h2',{},'Regole del piano'),el('ul',{},['Spuntini facoltativi.','Frutta: non più di 2 porzioni al giorno.','Pesare accuratamente, soprattutto i carboidrati. Pesi a crudo, al netto degli scarti, salvo dove indicato.','Verdure: circa 200 g, 50–70 g le insalate, con una buona parte di verdure verdi.','Limitare carote cotte e barbabietole rosse. Patate, legumi, mais e olive non valgono come verdura.','Verdure meglio stufate, saltate, al forno o alla griglia, senza parti bruciate.','Limitare il sale; liberi spezie, aromi, limone, aceto (non glassa di balsamico).','Acqua: almeno 1,5 litri. Niente bibite gassate, zuccherate o diet. Attenzione a caffè e tè.','Masticare lentamente e mangiare senza fare altro.','Tenere in frigo verdura cruda già pronta. Fare attività fisica.'].map(x=>el('li',{},x)))));
}
function render(){
 const focus=document.activeElement?.id,y=scrollY;
 $('#days').replaceChildren(...DAYS.map((d,i)=>el('button',{id:'d'+i,class:i===day?'on':'','aria-pressed':String(i===day),onclick:()=>{day=i;tab='menu';render()}},d[0])));
 $('#tabs').replaceChildren(...[['menu','Menu'],['saved','Ricette salvate'],['bal','Equilibrio']].map(([k,n])=>el('button',{id:'t'+k,class:tab===k?'on':'','aria-pressed':String(tab===k),onclick:()=>{tab=k;render()}},n)));
 const wishes=[...document.querySelectorAll('[id^="w-"]')].map(e=>[e.id,e.value]);
 $('#main').replaceChildren(tab==='menu'?menuView():tab==='saved'?savedView():balanceView(),
  ...Object.entries(VARIETA).map(([k,v])=>el('datalist',{id:'dl-'+k},v.map(x=>el('option',{value:x})))));
 for(const[id,v]of wishes){const e=document.getElementById(id);if(e)e.value=v}
 if(focus)document.getElementById(focus)?.focus({preventScroll:true});
 scrollTo(0,y);
}
render();connect();initSample();
})();
