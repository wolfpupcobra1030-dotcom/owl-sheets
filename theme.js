const appRender=render,rawRoll=roll,LOG=[];
let filter="All",editAb=false,prep=false;
const HUE={Barbarian:10,Bard:300,Cleric:45,Druid:100,Fighter:20,Monk:190,Paladin:50,Ranger:140,Rogue:260,Sorcerer:0,Warlock:280,Wizard:220};
const LBL={Sheet:"Actions"},ORDER=["Sheet","Spells","Inventory","Features","Notes","Compendium","Builder"];
TABS.push("Notes");P.Notes=document.createElement("div");D.Notes=document.createElement("div");C.Notes=document.createElement("div");P.Notes.append(D.Notes,C.Notes);
const grid=document.createElement("main"),L=document.createElement("aside"),M=document.createElement("div"),R=document.createElement("aside");
grid.append(L,M,R);$("top").after(grid);M.append(nav,...ORDER.map(t=>P[t]));
roll=(n,l)=>{const sent=window.opener&&!window.opener.closed;if(sent)rawRoll(n,l);const r=sent?"sent to Dice+":local(n);LOG.unshift(`<b>${esc(l)}</b> ${esc(r)}`);if(!sent)toast(`${l}: ${r}`);side()};
pips=(k,max)=>`<div class="r"><span class="grow">${esc(k.replace("slot","Level "))}</span>${max>12?`<input type="number" data-u="${k}" value="${s.used[k]||0}"> / ${max} used`:[...Array(max)].map((_,i)=>`<button class="pip" data-pip="${k}" data-i="${i}">${i<(s.used[k]||0)?"◇":"◆"}</button>`).join("")}</div>`;
function side(){const c=CL[s.build?.cls],m=c?.[2]!=null?mod(c[2]):0,res=resources();
  R.innerHTML=(c?.[2]!=null?box("Spellcasting",`<div class="stats"><div><b>${AB[c[2]].toUpperCase()}</b>Ability</div><div><b>${8+pb()+m}</b>DC</div><div><b>${sg(pb()+m)}</b>Attack</div></div>`+slots().map((n,i)=>n?pips("slot"+(i+1),n):"").join("")):"")
  +(res.length?box("Resources",res.map(r=>pips(...r)).join("")):"")
  +box("Recent rolls",`<select id="mode">${[["","Normal"],["adv","Advantage"],["dis","Disadvantage"]].map(([v,t])=>`<option value="${v}" ${v==mode?"selected":""}>${t}</option>`).join("")}</select>`+LOG.slice(0,6).map(x=>`<p>${x}</p>`).join(""))}
function spellDice(p){if(!p.dmg)return"";const t=p.level?1:1+(s.level>=5)+(s.level>=11)+(s.level>=17);return p.name=="Eldritch Blast"?p.dmg:p.dmg.replace(/(\d+)d/g,(_,n)=>n*t+"d")}
function row(name,sub,range,hit,dmg,text){return `<details data-n="a:${esc(name)}" ${O.has("a:"+name)?"open":""}><summary class="row"><span><b>${esc(name)}</b><small>${esc(sub)}</small></span><span>${esc(range)}</span><span>${hit===""?"":rb(hit,name+" attack")}</span><span>${dmg?`<button data-dmg="${esc(dmg)}" data-l="${esc(name)} damage">${esc(dmg)}</button>`:""}</span></summary><p>${rich(text)}</p><button data-snd="1">Share to Owlbear</button></details>`}
function actions(){const c=CL[s.build.cls],atk=c?.[2]!=null?pb()+mod(c[2]):pb();
  const list=[];
  for(const n of s.weapons){const x=find("weapon",n)||{},p=x.props||"",ranged=p.includes("ammunition"),m=p.includes("finesse")?Math.max(mod(0),mod(1)):mod(ranged?1:0);
    list.push(["Attack",row(n,p||"weapon",x.rng?x.rng+" ft":"5 ft",m+pb(),x.dmg+(m?sg(m):""),`${x.type} damage. ${p}`)])}
  list.push(["Attack",row("Unarmed Strike","melee","5 ft",mod(0)+pb(),String(Math.max(1,1+mod(0))),"Damage, grapple or shove.")]);
  for(const n of s.spells){const p=find("spell",n);if(!p)continue;const t=p.time=="bonus_action"?"Bonus Action":p.time=="reaction"?"Reaction":"Attack";
    if(p.atk||p.dmg||t!="Attack")list.push([t,row(n,p.level?"Level "+p.level+" spell":"Cantrip",p.rng||"",p.atk?atk:"",spellDice(p),body(p))])}
  for(const [l,n,t] of features()){const k=/bonus action/i.test(t)?"Bonus Action":/\breaction\b/i.test(t)?"Reaction":"";if(k)list.push([k,row(n,k+" · feature","","","",t)])}
  for(const x of s.cards)if(+x.charges)list.push(["Limited Use",row(x.name,`${x.charges-(x.used||0)} of ${x.charges} charges`,"","","",x.text)]);
  return `<div class="r">${["All","Attack","Bonus Action","Reaction","Limited Use"].map(f=>`<button data-filter="${f}" class="${f==filter?"on":""}">${f}</button>`).join("")}</div><div class="row head"><span>NAME</span><span>RANGE</span><span>HIT</span><span>DAMAGE</span></div>`+list.filter(x=>filter=="All"||x[0]==filter).map(x=>x[1]).join("")+`<p><b>Actions in combat:</b> Attack, Dash, Disengage, Dodge, Help, Hide, Influence, Magic, Ready, Search, Study, Utilize</p>`}
spells=()=>{const c=CL[s.build.cls],sl=slots(),top=sl.reduce((m,n,i)=>n?i+1:m,0);
  const item=(n,from)=>{const p=find("spell",n)||{};return `<details data-n="${esc(n)}" ${O.has(n)?"open":""}><summary class="spell"><b>${esc(n)}</b><small>${esc(from||p.rng||"")}</small>${from?"":`<button data-cast="${esc(n)}">Cast</button>`}</summary><small>${esc(p.meta)}</small><p>${rich(body(p))}</p><button data-snd="1">Share to Owlbear</button>${from?"":`<button data-forget="${esc(n)}">Remove</button>`}</details>`};
  let h=c?.[2]!=null?box("Spell slots",sl.map((n,i)=>n?pips("slot"+(i+1),n):"").join("")):"";
  for(let l=0;l<10;l++){const g=s.spells.filter(n=>(find("spell",n)?.level||0)==l);if(g.length)h+=box(l?"Level "+l:"Cantrips",g.map(n=>item(n)).join(""))}
  const it=s.cards.flatMap(x=>(x.spells||"").split(", ").filter(Boolean).map(n=>item(n,x.name)));if(it.length)h+=box("From items",it.join(""));
  h+=`<button data-prep="1">${prep?"Done":"Prepare or remove spells"}</button>`;
  if(prep){const list=(srd.spell||[]).filter(p=>p.meta.split(" | ").pop().includes(s.build.cls)&&p.level<=top).sort((a,b)=>a.level-b.level);
    h+=box(`${s.build.cls||""} spell list`,list.map(p=>`<button data-learn="${esc(p.name)}" class="${s.spells.includes(p.name)?"on":""}">${p.level} · ${esc(p.name)}</button>`).join(" ")||"No class spell list. Add spells from the Compendium.")}
  return h};
function header(){const b=s.build,sp=find("race",b.species),dv=body(sp).match(/Darkvision[^.]*?(\d+) feet/i)?.[1],ac=+s.ac+s.cards.reduce((t,c)=>t+(c.on?+c.acBonus||0:0),0),hd=find("class",b.cls)?.hd.faces||8;
  const stat=(v,l)=>`<div><b>${v}</b>${l}</div>`,dots=k=>[0,1,2].map(i=>`<button class="pip" data-pip="${k}" data-i="${i}">${i<(s.used[k]||0)?"●":"○"}</button>`).join("");
  return `<header style="--h:${HUE[b.cls]??40}"><div class="ava">${esc((b.cls||s.name||"?")[0])}</div><div class="grow"><input class="name" data-k="name" value="${esc(s.name)}" placeholder="Character name"><div class="r">${[["CLASS",b.cls?`${b.cls} ${s.level}${b.sub?" · "+b.sub:""}`:s.cls],["SPECIES",b.species],["BACKGROUND",b.bg]].map(([k,v])=>`<span><small>${k}</small>${esc(v||"—")}</span>`).join("")}</div></div><button data-rest="short">Short rest</button><button data-rest="long">Long rest</button><button data-lvl="1">Level up</button></header>
  <div class="strip"><div class="stats"><div class="ac"><b>${ac}</b>AC</div>${stat(rb(mod(1),"Initiative"),"Initiative")+stat((sp?.speed||30)+" ft","Speed")+stat(10+mod(4)+(s.skill.Perception||0)*pb(),"Passive Perc.")+stat(sg(pb()),"Proficiency")+stat(dv?dv+" ft":"—","Darkvision")}</div>
  <div class="hp"><small>HIT POINTS</small><div><big>${s.hp}</big> / ${num("max",s.max)} Temp ${num("temp",s.temp)}</div><progress max="${s.max||1}" value="${s.hp}"></progress><div class="r"><input type="number" id="amt" placeholder="0"><button data-a="dmg">Damage</button><button data-a="heal">Heal</button></div></div>
  <div><small>HIT DICE</small><div>${s.level-(s.used.hd||0)} / ${s.level} d${hd} <button data-hd="${hd}">Spend</button></div><small>DEATH SAVES</small><div>Success ${dots("ds")}</div><div>Failure ${dots("df")}</div></div><button data-t="insp" class="${s.insp?"on":""}">Inspiration</button></div>
  <div class="r"><details data-n="cond" ${O.has("cond")?"open":""}><summary>+ Condition</summary>${COND.map(c=>`<button data-t="cond.${c}" class="${s.cond[c]?"on":""}">${c}</button>`).join("")}</details>${COND.filter(c=>s.cond[c]).map(c=>`<span class="tag">${c}</span>`).join("")}${s.conc?`<span class="tag">Concentrating: ${esc(s.conc)} <button data-end="1">✕</button></span>`:""}</div>`}
function abilities(){return `<button data-editab="1">${editAb?"Done":"Edit ability scores"}</button><div class="abil">${[0,1,3,4,2,5].map(i=>`<section><div class="r"><button class="hex" data-d20="${mod(i)}" data-l="${AB[i]} check">${sg(mod(i))}<small>${s.ab[i]}</small></button><h2>${AB[i].toUpperCase()}</h2></div>${editAb?num("ab."+i,s.ab[i]):""}<div class="sk"><button data-t="save.${i}">${s.save[i]?"◆":"◇"}</button><span>Save</span>${rb(mod(i)+(s.save[i]?pb():0),AB[i]+" save")}</div>${Object.entries(SK).filter(([,a])=>a==i).map(([n])=>{const p=s.skill[n]||0;return `<div class="sk"><button data-sk="${n}">${["◇","◆","◈"][p]}</button><span>${n}</span>${rb(mod(i)+p*pb(),n)}</div>`}).join("")}</section>`).join("")}</div>
  <section><h2>Backup</h2><a download="character.json" href="data:application/json,${encodeURIComponent(JSON.stringify(s))}">Save a copy</a><input type="file" id="load" accept=".json"></section>`}
render=()=>{appRender();$("left").innerHTML="";
  $("top").innerHTML=header();L.innerHTML=abilities();side();
  nav.innerHTML=ORDER.map(t=>`<button data-tab="${t}" class="${t==tab?"on":""}">${LBL[t]||t}</button>`).join("");P.Notes.hidden=tab!="Notes";
  D.Sheet.innerHTML=actions();D.Notes.innerHTML=`<textarea data-k="notes" rows="18" placeholder="Notes">${esc(s.notes)}</textarea>`};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.closest("summary"))e.preventDefault();
  if(d.filter){filter=d.filter;render()}
  if(d.editab){editAb=!editAb;render()}
  if(d.prep){prep=!prep;render()}
  if(d.learn){s.spells=s.spells.includes(d.learn)?s.spells.filter(n=>n!=d.learn):[...s.spells,d.learn];save()}
  if(d.end){s.conc="";save()}
  if(d.lvl&&s.level<20){s.level++;save();toast(`Level ${s.level}. New features are on the Features tab. Edit ability scores if you gained an increase.`)}
  if(d.hd&&(s.used.hd||0)<s.level){const g=Math.max(0,1+Math.floor(Math.random()*d.hd)+mod(2));s.used.hd=(s.used.hd||0)+1;s.hp=Math.min(s.max,s.hp+g);toast("Hit Die healed "+g);save()}});
document.head.insertAdjacentHTML("beforeend",`<style>body{max-width:1500px;background:#110f0d;color:#ece4d6}section,.strip>*{background:#1b1815;border:1px solid #38322a;border-radius:8px}input,select,textarea,button{background:#151310;border-color:#38322a}h2,summary b{color:#ece4d6}h2{font-size:16px;color:#d9a94e}
header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:18px;border-radius:8px;background:linear-gradient(100deg,hsl(var(--h) 40% 17%),#1b1815)}.ava{width:64px;height:64px;border-radius:50%;border:2px solid #d9a94e;display:grid;place-items:center;font:700 30px Alegreya}.name{font:700 30px Alegreya,serif;border:0;background:none}small{display:block;color:#a99c86;font-size:12px}.grow{flex:1}
.strip{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.strip>*{padding:10px}.hp{flex:1;min-width:250px}big{font:700 34px Alegreya}progress{width:100%;accent-color:#d96c5f;height:6px}.stats{display:flex;flex-wrap:wrap;gap:6px}.stats>div{border:1px solid #38322a;border-radius:8px;padding:8px;min-width:58px;text-align:center;font-size:12px}.stats b{display:block;font-size:19px}.stats .ac{border-color:#d9a94e;border-radius:8px 8px 40px 40px}
main{display:grid;grid-template-columns:300px minmax(0,1fr) 250px;gap:14px}@media(max-width:1000px){main{grid-template-columns:1fr}}.abil{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.abil section{padding:8px;margin:0}.hex{width:48px;height:52px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#38322a;border:0;font-weight:700;padding:0}.sk{display:flex;align-items:center;gap:4px;font-size:13px}.sk span{flex:1}.sk button{border:0;background:none;padding:2px}.pip{border:0;background:none;color:#d9a94e;font-size:20px;padding:0 2px}.tag{border:1px solid #d9a94e;border-radius:12px;padding:2px 10px}
.row{display:grid;grid-template-columns:minmax(0,1fr) 90px 60px 90px;gap:6px;align-items:center}.head{color:#a99c86;font-size:12px}.spell{display:flex;gap:8px;align-items:center}.spell small{flex:1;text-align:right}</style>`);
render();
