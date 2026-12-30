const FULL="2 3 42 43 432 433 4331 4332 43331 43332 433321 433321 4333211 4333211 43332111 43332111 433321111 433331111 433332111 433332211".split(" ");
const CL={Barbarian:[2,"1 3 7 10 11 17"],Bard:[3,"",5,1],Cleric:[2,"5 6 9 13 14",4,1],Druid:[2,"1 2 6 9 10 11 14 17",4,1],Fighter:[2,"0 1 3 5 6 7 11 13 17"],Monk:[2,"0 3 5 6 14 16"],Paladin:[2,"3 6 7 9 13 14",5,.5],Ranger:[3,"1 3 6 8 10 11 16 17",4,.5],Rogue:[4,"0 3 4 6 7 8 11 13 15 16"],Sorcerer:[2,"2 4 6 7 13 14",5,1],Warlock:[2,"2 4 5 7 8 10 14",5,0],Wizard:[2,"2 5 6 8 9 10 14",3,1]};
const BG={Acolyte:["3 4 5","Insight,Religion","Magic Initiate"],Criminal:["1 2 3","Sleight of Hand,Stealth","Alert"],Sage:["2 3 4","Arcana,History","Magic Initiate"],Soldier:["0 1 2","Athletics,Intimidation","Savage Attacker"]};
const CATS={spell:"Spells",item:"Items",feat:"Feats",race:"Species",background:"Backgrounds",classFeature:"Class features"};
const TABS=["Sheet","Features","Spells","Inventory","Compendium","Builder"],N=Object.keys(SK),base=render,O=new Set();
let tab="Sheet",cat="spell",query="",hbd={name:"",cls:"",text:""},w={n:0,ab:[15,14,13,12,10,8],sk:[],name:"",level:1};
const find=(k,n)=>(srd[k]||[]).find(x=>x.name==n),body=e=>[].concat(e?.entries||[]).join("\n\n");
const rich=t=>esc(t).replace(/\b\d*d\d+(\s*\+\s*\d+)?/g,m=>`<button data-dmg="${m}">${m}</button>`);
const card=(n,t,x="")=>`<details data-n="${esc(n)}" ${O.has(n)?"open":""}><summary>${esc(n)}</summary><p>${rich(t)}</p><div class="r">${x}<button data-snd="1">Send to Owlbear</button></div></details>`;
const box=(h,c)=>`<section><h2>${esc(h)}</h2>${c}</section>`;
const opts=(l,v,p)=>`<option value="">${p}</option>`+l.map(x=>`<option ${x==v?"selected":""}>${esc(x)}</option>`).join("");
const sel=(a,l,v,p)=>`<select ${a}>${opts(l,v,p)}</select>`,names=k=>(srd[k]||[]).map(x=>x.name);
let pips=(k,max)=>`<div class="r"><span style="min-width:150px">${k.replace("slot","Level ")}</span>${max>12?`<input type="number" data-u="${k}" value="${s.used[k]||0}"> used of ${max}`:[...Array(max)].map((_,i)=>`<button data-pip="${k}" data-i="${i}">${i<(s.used[k]||0)?"●":"○"}</button>`).join("")}</div>`;
function slots(){const c=CL[s.build.cls],l=Math.min(s.level,20);if(!c||c[2]==null)return[];
  if(c[3])return[...FULL[Math.ceil(l*c[3])-1]].map(Number);
  const lv=Math.min(5,Math.ceil(l/2));return[...Array(lv)].map((_,i)=>i==lv-1?(l<2?1:l<11?2:l<17?3:4):0)}
function resources(){const c=s.build.cls,l=Math.min(s.level,20),t=find("class",c)?.res||{},r=Object.keys(t).filter(k=>t[k][l-1]).map(k=>[k,t[k][l-1]]);
  if(c=="Paladin")r.push(["Lay on Hands",5*l]);if(c=="Bard")r.push(["Bardic Inspiration",Math.max(1,mod(5))]);return r}
function features(){const b=s.build,h=s.hb.find(h=>h.name==b.sub&&h.cls==b.cls);
  let out=(srd.classFeature||[]).filter(f=>f.className==b.cls).map(f=>[f.level,f.name,body(f)]);
  if(h){const p=h.text.split(/^Level (\d+):\s*(.*)$/m);for(let i=1;i<p.length;i+=3)out.push([+p[i],p[i+1],p[i+2].trim()])}
  else out.push(...(srd.subclassFeature||[]).filter(f=>f.subclassShortName==b.sub).map(f=>[f.level,f.name,body(f)]));
  return out.filter(f=>f[0]<=s.level).sort((a,b)=>a[0]-b[0])}
function attacks(del){return s.weapons.map((n,i)=>{const x=find("weapon",n)||{},p=x.props||"",m=p.includes("finesse")?Math.max(mod(0),mod(1)):mod(p.includes("ammunition")?1:0),dm=x.dmg+(m?sg(m):"");
  return `<div class="r"><b style="flex:1">${esc(n)}</b><small>${esc(p)}</small> Hit ${rb(m+pb(),n+" attack")} <button data-dmg="${dm}" data-l="${esc(n)} damage">${dm} ${esc(x.type)}</button>${del?`<button data-drop="${i}">✕</button>`:""}</div>`}).join("")||"No weapons yet. Add them on the Inventory tab."}
function armorClass(){const a=find("armor",s.armor),d=mod(1),c=s.build.cls;
  return(a?a.base+(a.dex?(a.cap?Math.min(d,a.cap):d):0):10+d+(c=="Barbarian"?mod(2):c=="Monk"&&!s.shield?mod(4):0))+(s.shield?2:0)}
function spells(){const c=CL[s.build.cls];let h="";
  if(c?.[2]!=null){const m=pb()+mod(c[2]);h+=box("Spellcasting",`<div class="r">Save DC ${8+m} | Attack ${rb(m,"Spell attack")}</div>`+slots().map((n,i)=>n?pips("slot"+(i+1),n):"").join(""))}
  const one=(n,from)=>{const p=find("spell",n)||{};return card(n,(p.meta||"")+"\n\n"+body(p),from?`From ${esc(from)}`:`<button data-cast="${esc(n)}">Cast</button><button data-forget="${esc(n)}">Remove</button>`)};
  const lv=n=>find("spell",n)?.level||0;
  for(let l=0;l<10;l++){const g=s.spells.filter(n=>lv(n)==l);if(g.length)h+=box(l?"Level "+l:"Cantrips",g.map(n=>one(n)).join(""))}
  const it=s.cards.flatMap(x=>(x.spells||"").split(", ").filter(Boolean).map(n=>one(n,x.name)));
  if(it.length)h+=box("From items",it.join(""));
  return h+`<button data-tab="Compendium">Add spells from the compendium</button>`}
function compendium(){const q=query.toLowerCase(),list=(srd[cat]||[]).filter(e=>(e.name+" "+(e.meta||"")).toLowerCase().includes(q));
  return box("Compendium",`<div class="r">${Object.entries(CATS).map(([k,v])=>`<button data-cat="${k}" class="${k==cat?"on":""}">${v}</button>`).join("")}</div><input class="w" data-v="query" placeholder="Search name, class or school, then press Enter" value="${esc(query)}"><p>${list.length} results${list.length>40?", showing 40":""}</p>`+list.slice(0,40).map(e=>card(e.name,(e.meta?e.meta+"\n\n":"")+body(e),`<button data-add="${esc(e.name)}">Add to sheet</button>`)).join(""))
  +box("Homebrew subclass",`<div class="r">${sel('data-v="copy"',names("subclass"),"","Copy an existing subclass")}${sel('data-v="hb.cls"',Object.keys(CL),hbd.cls,"Class")}<input data-v="hb.name" placeholder="Subclass name" value="${esc(hbd.name)}"></div><p>Start each feature on its own line, like "Level 3: Feature name".</p><textarea rows="10" data-v="hb.text">${esc(hbd.text)}</textarea><button data-hbsave="1">Save subclass</button>`)}
function builder(){const steps=["Class","Background","Species","Abilities","Skills","Finish"];
  const pick=(k,key,info)=>`<div class="cols">${(srd[key]||[]).map(e=>box(e.name,`<p>${esc(info(e))}</p><button data-pick="${k}:${esc(e.name)}" class="${w[k]==e.name?"on":""}">${w[k]==e.name?"Chosen":"Choose"}</button>`)).join("")}</div>`;
  const bg=BG[w.bg],ups=bg?bg[0].split(" ").map(i=>AB[i]):[],c=CL[w.cls];
  const pages=[()=>pick("cls","class",e=>`Hit die d${e.hd.faces}. Saves: ${e.proficiency.join(", ").toUpperCase()}`),()=>pick("bg","background",body),()=>pick("species","race",e=>body(e).slice(0,350)),
  ()=>box("Ability scores",`<p>The standard array is filled in. Rearrange or type your own.</p>`+AB.map((a,i)=>`<div class="r">${a.toUpperCase()} <input type="number" data-w="ab.${i}" value="${w.ab[i]}"></div>`).join("")+(bg?`<div class="r">+2 ${sel('data-w="p2"',ups,w.p2,"Choose")} +1 ${sel('data-w="p1"',ups,w.p1,"Choose")}</div>`:"Pick a background to get your ability increases.")),
  ()=>c?box(`Choose ${c[0]} skills`,(c[1]?c[1].split(" ").map(i=>N[i]):N).map(n=>`<button data-skw="${n}" class="${w.sk.includes(n)?"on":""}">${n}</button>`).join(" ")):"Pick a class first.",
  ()=>box("Finish",`<div class="r"><input data-w="name" placeholder="Character name" value="${esc(w.name)}"> Level <input type="number" data-w="level" value="${w.level}"><button data-make="1">Create character</button></div><p>This replaces the current character. Save a copy first (bottom of the Sheet tab).</p>`)];
  return `<div class="r">${steps.map((x,i)=>`<button data-step="${i}" class="${i==w.n?"on":""}">${i+1}. ${x}</button>`).join("")}</div>`+pages[w.n]()+(w.n<5?`<button data-step="${w.n+1}">Next</button>`:"")}
function create(){if(!w.cls||!w.bg||!w.species)return toast("Pick a class, background and species first.");
  const b=BG[w.bg];
  s={...blank,name:w.name,level:Math.max(1,Math.min(20,+w.level||1)),ab:w.ab.map((v,i)=>Math.min(20,+v+(w.p2==AB[i]?2:0)+(w.p1==AB[i]?1:0))),save:{},skill:{},cond:{},cards:[],spells:[],used:{},weapons:[],hb:s.hb,build:{cls:w.cls,bg:w.bg,species:w.species},cls:w.species+" "+w.cls,max:0,hp:0};
  for(const x of find("class",w.cls).proficiency)s.save[AB.indexOf(x)]=true;
  for(const n of [...w.sk,...b[1].split(",")])s.skill[n]=1;
  tab="Sheet";save()}

document.head.insertAdjacentHTML("beforeend","<style>body,nav{background:#08080a}section,.ab div{background:#141418;border:1px solid #2b2b35}input,select,textarea,button{background:#0d0d11}nav{position:sticky;top:0;display:flex;overflow-x:auto;border-bottom:1px solid #2b2b35;margin-bottom:14px;z-index:2}nav button{border:0;border-bottom:3px solid transparent;border-radius:0;padding:12px 16px}nav .on{border-bottom-color:#e8b75a}details{border-top:1px solid #2b2b35;padding:8px 0}summary{cursor:pointer;font-weight:700}[hidden]{display:none!important}</style>");
const cols=document.querySelector(".cols"),adder=$("paste").closest("section"),nav=document.createElement("nav"),P={},D={},C={};
cols.before(nav);
for(const t of TABS){P[t]=document.createElement("div");D[t]=document.createElement("div");C[t]=document.createElement("div");P[t].append(D[t],C[t]);cols.before(P[t])}
P.Sheet.append($("left"));P.Compendium.prepend(adder);cols.hidden=true;

render=()=>{s.build||={};s.spells||=[];s.used||={};s.weapons||=[];s.hb||=[];
  const hd=find("class",s.build.cls)?.hd.faces;
  if(hd){const m=hd+mod(2)+(s.level-1)*Math.max(1,hd/2+1+mod(2));if(!s.manualHP&&m!=s.max){s.hp=Math.max(0,s.hp+m-s.max);s.max=m}if(!s.manualAC)s.ac=armorClass()}
  base();
  nav.innerHTML=TABS.map(t=>`<button data-tab="${t}" class="${t==tab?"on":""}">${t}</button>`).join("");
  for(const t of TABS){P[t].hidden=t!=tab;C[t].innerHTML=""}
  [...$("cards").children].forEach((el,i)=>{const c=s.cards[i];
    el.insertAdjacentHTML("beforeend",(c.spells||"").split(", ").filter(Boolean).map(n=>`<button data-goto="${esc(n)}">Open spell: ${esc(n)}</button>`).join(""));
    C[{item:"Inventory",spell:"Spells"}[c.type]||"Features"].append(el)});
  D.Sheet.innerHTML=box("Attacks",attacks());
  const sp=find("race",s.build.species),bg=find("background",s.build.bg),feat=find("feat",BG[s.build.bg]?.[2]);
  const subs=[...(srd.subclass||[]).filter(x=>x.className==s.build.cls),...s.hb.filter(x=>x.cls==s.build.cls)].map(x=>x.name);
  D.Features.innerHTML=s.build.cls?box(`${s.build.cls} ${s.level}`,`<div class="r">Subclass ${sel('data-v="sub"',subs,s.build.sub,"None")}<button data-rest="short">Short rest</button><button data-rest="long">Long rest</button></div>`+resources().map(r=>pips(...r)).join("")+features().map(f=>card(`${f[1]} (level ${f[0]})`,f[2])).join(""))
    +box("Species and background",[].concat(sp?.entries||[]).map(t=>card(t.split(":")[0],t.slice(t.indexOf(":")+1))).join("")+(bg?card(bg.name,body(bg)):"")+(feat?card(feat.name,body(feat)):"")):box("No class yet",`<button data-tab="Builder">Open the builder</button>`);
  D.Spells.innerHTML=spells();
  D.Inventory.innerHTML=box("Weapons",attacks(true)+sel('data-v="addW"',names("weapon"),"","Add a weapon"))+box("Armor",`<div class="r">${sel('data-v="armor"',names("armor"),s.armor,"No armor")}<label><input type="checkbox" data-v="shield" ${s.shield?"checked":""}> Shield</label></div>`);
  D.Compendium.innerHTML=compendium();D.Builder.innerHTML=builder()};

document.addEventListener("toggle",e=>{const n=e.target.dataset.n;e.target.open?O.add(n):O.delete(n)},true);
document.addEventListener("change",e=>{const k=e.target.dataset.k;if(k=="max")s.manualHP=true;if(k=="ac")s.manualAC=true},true);
document.addEventListener("change",e=>{const el=e.target,{v,u,w:k}=el.dataset,val=el.value;
  if(k){const[a,i]=k.split(".");i!=null?w[a][i]=val:w[a]=val;return}
  if(u){s.used[u]=+val;return save()}
  if(!v)return;
  if(v.startsWith("hb.")){hbd[v.slice(3)]=val;return}
  if(v=="copy"){const x=find("subclass",val);if(x)hbd={name:x.name+" (homebrew)",cls:x.className,text:srd.subclassFeature.filter(f=>f.subclassShortName==x.name).sort((a,b)=>a.level-b.level).map(f=>`Level ${f.level}: ${f.name}\n${body(f)}`).join("\n\n")}}
  if(v=="addW"&&val)s.weapons.push(val);
  if(v=="armor"){s.armor=val;delete s.manualAC}
  if(v=="shield"){s.shield=el.checked;delete s.manualAC}
  if(v=="sub")s.build.sub=val;
  if(v=="query")query=val;
  save()});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,host=b.closest("details,section");
  if(d.tab){tab=d.tab;render()}
  if(d.e!=null){tab="Compendium";render()}
  if(d.dmg)roll(d.dmg.replace(/\s/g,""),d.l||host.querySelector("summary,h2").textContent);
  if(d.snd)toast(send({type:"text",title:host.querySelector("summary").textContent,text:host.querySelector("p").textContent})?"Sent to Owlbear":"Open the sheet from the Sheet Link panel in Owlbear first.");
  if(d.pip){const i=+d.i;s.used[d.pip]=i<(s.used[d.pip]||0)?i:i+1;save()}
  if(d.rest){if(d.rest=="long"){s.used={};s.hp=s.max;s.temp=0}else for(const k in s.used){if(k=="Focus Points"||s.build.cls=="Warlock"&&k.startsWith("slot"))s.used[k]=0;else if(/Rages|Second Wind|Channel/.test(k))s.used[k]=Math.max(0,s.used[k]-1)}save()}
  if(d.cast){const p=find("spell",d.cast)||{};if(p.level){const i=slots().findIndex((n,i)=>i+1>=p.level&&n>(s.used["slot"+(i+1)]||0));if(i<0)return toast("No slot left for that spell.");s.used["slot"+(i+1)]=(s.used["slot"+(i+1)]||0)+1}if(p.conc)s.conc=d.cast;toast("Cast "+d.cast);save()}
  if(d.forget){s.spells=s.spells.filter(n=>n!=d.forget);save()}
  if(d.goto){tab="Spells";O.add(d.goto);render()}
  if(d.drop){s.weapons.splice(+d.drop,1);save()}
  if(d.cat){cat=d.cat;query="";render()}
  if(d.add){const x=find(cat,d.add);
    if(cat=="spell"){if(!s.spells.includes(x.name))s.spells.push(x.name)}
    else if(cat=="item"&&find("weapon",x.name))s.weapons.push(x.name);
    else s.cards.push({...parse(x.name+"\n"+body(x)),type:cat=="item"?"item":"feature"});
    toast("Added "+x.name);save()}
  if(d.hbsave){if(!hbd.name||!hbd.cls)return toast("Give the subclass a name and class.");s.hb=[...s.hb.filter(h=>h.name!=hbd.name),{...hbd}];if(s.build.cls==hbd.cls)s.build.sub=hbd.name;toast("Subclass saved");save()}
  if(d.step){w.n=+d.step;render()}
  if(d.pick){const[k,n]=d.pick.split(":");w[k]=n;if(k=="cls")w.sk=[];if(k=="bg")w.p1=w.p2="";render()}
  if(d.skw){const n=d.skw;if(w.sk.includes(n))w.sk=w.sk.filter(x=>x!=n);else if(w.sk.length<CL[w.cls][0])w.sk.push(n);render()}
  if(d.make)create()});
fetch("srd.json").then(r=>r.json()).then(j=>{srd=j;render()});
render();
