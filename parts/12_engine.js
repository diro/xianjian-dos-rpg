/* ============ 核心引擎：狀態 / 探索 / 事件 / 選單 ============ */
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const DIRV = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
const OPP  = {up:'down', down:'up', left:'right', right:'left'};
const STOP = {stop:true};
const SAVE_KEY = 'xianjian_dos_save_v1';
const FONT = '"Songti TC","Noto Serif TC","SimSun",serif';

const G = {
  mode:'title',           // title|explore|event|menu|battle|gameover|ending
  map:null, flags:{}, gold:0, items:{},
  party:[], allChars:{},
  player:{x:0,y:0,px:0,py:0,dir:'down',moving:false,tx:0,ty:0},
  npcs:[], hiddenNpc:new Set(),
  dlg:null, choice:null, shop:null, menus:[],
  fadeA:0, fadeJob:null, irisR:1, irisJob:null, shake:0, animT:0, amb:null,
  god:false, banner:null, expParts:[], iso:true, cheat:null, autoBattle:false,
  followers:[], trail:[],
  lock:false, evtBusy:false,
  toast:null, mapToast:null,
  titleSel:0, titleHelp:false, goSel:0,
  ending:null, frameWaiters:[],
};

/* ---------- 小工具 ---------- */
function nextFrame(){ return new Promise(r=>G.frameWaiters.push(r)); }
async function sleep(ms){ for(let i=0,n=Math.ceil(ms/16.7);i<n;i++) await nextFrame(); }   // 以幀計時，背景分頁/自動化測試皆可推進
function fadeTo(target,dur=300){
  if(G.fadeJob){ const j=G.fadeJob; G.fadeJob=null; j.res(); }   // 防止舊任務被蓋掉造成 Promise 懸空
  return new Promise(res=>{ const frames=Math.max(1,dur/16.7); G.fadeJob={target,res,speed:(target-G.fadeA)/frames}; });
}
/* 圓形光圈轉場（地圖切換用，經典 DOS 風）：irisR 1=全開 0=全黑 */
function irisTo(target,dur=280){
  if(G.irisJob){ const j=G.irisJob; G.irisJob=null; j.res(); }
  return new Promise(res=>{ const frames=Math.max(1,dur/16.7); G.irisJob={target,res,speed:(target-G.irisR)/frames}; });
}
function cmpv(a,op,b){ switch(op){case'==':return a===b;case'!=':return a!==b;case'>':return a>b;case'<':return a<b;case'>=':return a>=b;case'<=':return a<=b;} return false; }
function checkCond(cond){ if(!cond) return true; return cond.every(c=>cmpv(G.flags[c.k]||0,c.op,c.v)); }
function toast(text){ G.toast={text,timer:110}; }

/* ---------- 文字 / 視窗 ---------- */
function txt(s,x,y,col='#f0ead0',size=16,align='left',bold=false){
  ctx.font=`${bold?'bold ':''}${size}px ${FONT}`; ctx.fillStyle=col; ctx.textAlign=align; ctx.textBaseline='top';
  ctx.fillText(s,x,y); ctx.textAlign='left';
}
function winBox(x,y,w,h,alpha=.93){
  const gr=ctx.createLinearGradient(x,y,x,y+h);
  gr.addColorStop(0,`rgba(14,20,66,${alpha})`); gr.addColorStop(1,`rgba(8,10,40,${alpha})`);
  ctx.fillStyle=gr; ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#c8a040'; ctx.lineWidth=2; ctx.strokeRect(x+1,y+1,w-2,h-2);
  ctx.strokeStyle='#5a4a18'; ctx.lineWidth=1; ctx.strokeRect(x+4.5,y+4.5,w-9,h-9);
}
function wrapCJK(s,n){ const out=[]; let cur=''; for(const ch of s){ cur+=ch; if(cur.length>=n){out.push(cur);cur='';} } if(cur)out.push(cur); return out; }
function otxt(s,x,y,col,size=16,bold=true,align='left'){
  ctx.font=`${bold?'bold ':''}${size}px ${FONT}`; ctx.textAlign=align; ctx.textBaseline='top';
  ctx.fillStyle='#0a0806';
  for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1],[2,2]]) ctx.fillText(s,x+ox,y+oy);
  ctx.fillStyle=col; ctx.fillText(s,x,y);
  ctx.textAlign='left';
}
function drawBar(x,y,w,h,ratio,kind){
  ratio=Math.max(0,Math.min(1,ratio));
  ctx.fillStyle='#181020'; ctx.fillRect(x-1,y-1,w+2,h+2);
  ctx.fillStyle='#3a3044'; ctx.fillRect(x,y,w,h);
  const col = kind==='mp' ? '#5878e8' : (ratio>.5?'#48c858':ratio>.25?'#e8c040':'#e05050');
  ctx.fillStyle=col; ctx.fillRect(x,y,Math.round(w*ratio),h);
  ctx.fillStyle='rgba(255,255,255,.28)'; ctx.fillRect(x,y,Math.round(w*ratio),1);
}
function drawListWin(x,y,w,items,sel,title){
  const th=title?26:0, h=items.length*24+20+th;
  winBox(x,y,w,h);
  if(title) txt(title,x+w/2,y+10,'#f0d060',16,'center',true);
  items.forEach((it,i)=>{
    const yy=y+12+th+i*24;
    if(i===sel){ ctx.fillStyle='rgba(200,160,64,.25)'; ctx.fillRect(x+8,yy-2,w-16,22); txt('▶',x+10,yy,'#f0d060',15); }
    txt(it.label,x+30,yy,it.disabled?'#777':'#f0ead0',15);
    if(it.right) txt(it.right,x+w-12,yy,it.disabled?'#777':'#c8c8a0',14,'right');
  });
  return h;
}

/* ---------- 角色 / 物品 ---------- */
function expNeed(L){ return 30*(L-1)*(L-1)+70*(L-1); }
function calcStats(ch){
  const g=CHARS[ch.key].growth, L=ch.lv-1;
  ch.maxhp=g.hp[0]+g.hp[1]*L; ch.maxmp=g.mp[0]+g.mp[1]*L;
  ch.atk=g.atk[0]+g.atk[1]*L; ch.mag=g.mag[0]+g.mag[1]*L;
  ch.def=g.def[0]+g.def[1]*L; ch.spd=g.spd[0]+g.spd[1]*L; ch.luk=g.luk[0]+g.luk[1]*L;
}
function makeChar(key,lv){
  const c=CHARS[key];
  const ch={key,name:c.name,sprite:c.sprite,lv,exp:expNeed(lv),skills:[],hp:0,mp:0,defend:false};
  calcStats(ch); ch.hp=ch.maxhp; ch.mp=ch.maxmp;
  (c.learn||[]).forEach(l=>{ if(l.lv<=lv&&SKILLS[l.skill]&&!ch.skills.includes(l.skill)) ch.skills.push(l.skill); });
  return ch;
}
function addExp(ch,n){
  const msgs=[]; ch.exp+=n;
  while(ch.exp>=expNeed(ch.lv+1)){
    ch.lv++; const o={hp:ch.maxhp,mp:ch.maxmp}; calcStats(ch);
    ch.hp=Math.min(ch.maxhp,ch.hp+ch.maxhp-o.hp); ch.mp=Math.min(ch.maxmp,ch.mp+ch.maxmp-o.mp);
    msgs.push({text:`${ch.name} 升到了 ${ch.lv} 級！`, lvup:true});
    (CHARS[ch.key].learn||[]).forEach(l=>{ if(l.lv===ch.lv&&!ch.skills.includes(l.skill)){ ch.skills.push(l.skill); msgs.push({text:`${ch.name} 領悟了「${SKILLS[l.skill].name}」！`, skill:l.skill}); } });
  }
  return msgs;
}
function joinParty(key){
  if(G.party.some(p=>p.key===key)) return;
  if(!G.allChars[key]) G.allChars[key]=makeChar(key,CHARS[key].joinLv||1);
  G.party.push(G.allChars[key]);
  syncFollowers();
}
function addItem(id,n=1){ G.items[id]=(G.items[id]||0)+n; }
function remItem(id,n=1){ G.items[id]=Math.max(0,(G.items[id]||0)-n); if(!G.items[id]) delete G.items[id]; }

/* ---------- 地圖 / NPC ---------- */
function loadMapState(map){
  G.map=map; G.hiddenNpc.clear();
  G.npcs=(MAPS[map].npcs||[]).map(d=>({...d, px:d.x*TS, py:d.y*TS, dir:d.dir||'down',
    sx:d.x, sy:d.y, wt:90+((d.x*37+d.y*91)%240), wmoving:false}));
  G.mapToast={text:MAPS[map].name, timer:140};
  G.amb=makeAmbient(map);
}
/* ---- 隊員跟隨（蜈蚣式：隊員沿隊長足跡行走） ---- */
function syncFollowers(){
  const p=G.player;
  const old={}; G.followers.forEach(f=>old[f.key]=f);
  G.followers=G.party.slice(1).map(ch=>old[ch.sprite]||({key:ch.sprite,px:p.px,py:p.py,dir:p.dir,moving:false}));
}
function snapFollowers(){
  const p=G.player;
  G.trail=[];
  G.followers.forEach(f=>{ f.px=p.px; f.py=p.py; f.dir=p.dir; f.moving=false; });
}
function updateFollowers(){
  G.followers.forEach((f,i)=>{
    const tgt=G.trail[i];
    if(!tgt){ f.moving=false; return; }
    const tx=tgt.x*TS, ty=tgt.y*TS;
    const dx=tx-f.px, dy=ty-f.py;
    if(!dx&&!dy){ f.moving=false; return; }
    f.moving=true;
    if(dx){ f.dir=dx>0?'right':'left'; f.px+=Math.sign(dx)*Math.min(4,Math.abs(dx)); }
    else { f.dir=dy>0?'down':'up'; f.py+=Math.sign(dy)*Math.min(4,Math.abs(dy)); }
  });
}

/* ---- 路人閒晃（戶外城鎮的村民在出生點附近散步） ---- */
const WANDER_SPRITES=new Set(['vill1','vill2','vill3','kid','maid']);
const WANDER_MAPS=new Set(['yuhang','suzhou','island','palace']);
function updateWander(){
  if(!WANDER_MAPS.has(G.map)) return;
  const m=MAPS[G.map], p=G.player;
  for(const n of visibleNpcs()){
    if(!WANDER_SPRITES.has(n.sprite)) continue;
    if(n.wmoving){
      const tx=n.x*TS, ty=n.y*TS;
      n.px+=Math.sign(tx-n.px)*Math.min(2,Math.abs(tx-n.px));
      n.py+=Math.sign(ty-n.py)*Math.min(2,Math.abs(ty-n.py));
      if(n.px===tx&&n.py===ty) n.wmoving=false;
      continue;
    }
    if(--n.wt>0) continue;
    n.wt=140+Math.random()*260;
    const dirs=['up','down','left','right'];
    const d=dirs[(Math.random()*4)|0];
    if(Math.random()<.45){ n.dir=d; continue; }            // 只轉頭看看
    const [dx,dy]=DIRV[d], nx=n.x+dx, ny=n.y+dy;
    if(Math.abs(nx-n.sx)>2||Math.abs(ny-n.sy)>2) continue;
    if(nx<0||ny<0||nx>=m.w||ny>=m.h||!WALKABLE.has(m.tiles[ny][nx])) continue;
    if(nx===p.x&&ny===p.y) continue;
    if(p.moving&&nx===p.tx&&ny===p.ty) continue;
    if(G.npcs.some(o=>o!==n&&o.x===nx&&o.y===ny)) continue;
    if((m.triggers||[]).some(t=>t.x===nx&&t.y===ny)) continue;
    n.dir=d; n.x=nx; n.y=ny; n.wmoving=true;
  }
}
function visibleNpcs(){
  const seen=new Set(), out=[];
  for(const n of G.npcs){
    if(seen.has(n.id)) continue;
    if(G.hiddenNpc.has(n.id)) { seen.add(n.id); continue; }
    if(checkCond(n.cond)){ seen.add(n.id); out.push(n); }
  }
  return out;
}
function findNpc(id){ return visibleNpcs().find(n=>n.id===id) || G.npcs.find(n=>n.id===id); }
function walkableAt(x,y){
  const m=MAPS[G.map];
  if(x<0||y<0||x>=m.w||y>=m.h) return false;
  if(!WALKABLE.has(m.tiles[y][x])) return false;
  if(visibleNpcs().some(n=>n.x===x&&n.y===y)) return false;
  return true;
}
async function warpTo(map,x,y,dir,fade=true){
  G.lock=true;
  if(fade) await irisTo(0,260);
  loadMapState(map);
  const p=G.player; p.x=x; p.y=y; p.px=x*TS; p.py=y*TS; p.dir=dir||p.dir; p.moving=false;
  snapFollowers();
  playMusic(MAPS[map].music);
  if(fade) await irisTo(1,300);
  G.lock=false;
  if(!G.evtBusy) checkAuto();
}
function checkAuto(){
  const m=MAPS[G.map];
  if(!m.auto||G.evtBusy) return;
  const a=m.auto.find(a=>checkCond(a.cond));
  if(a) startEvent(a.event?EVENTS[a.event]:a.ev);
}

/* ---------- 事件直譯器 ---------- */
function startEvent(cmds){
  if(!cmds||G.evtBusy) return;
  G.evtBusy=true; G.mode='event';
  (async()=>{
    try{ await execCmds(cmds); }
    catch(e){ if(e!==STOP) console.error('[事件錯誤]',e); }
    G.evtBusy=false; G.dlg=null; G.choice=null; G.shop=null;
    if(G.mode==='event') G.mode='explore';
    if(G.mode==='explore') checkAuto();
  })();
}
async function execCmds(cmds){ for(const c of cmds||[]) await execCmd(c); }
async function execCmd(c){
  switch(c.t){
    case 'say': await showSay(c.who||'',c.text); break;
    case 'choice': { const i=await showChoice(c.q,c.opts.map(o=>o.txt)); await execCmds(c.opts[i].then); break; }
    case 'if': await execCmds(cmpv(G.flags[c.k]||0,c.op,c.v)?c.then:(c.else||[])); break;
    case 'flag': G.flags[c.k]=c.v; break;
    case 'addflag': G.flags[c.k]=(G.flags[c.k]||0)+c.v; break;
    case 'give': addItem(c.item,c.n||1); sfx('gold'); spawnGiveFx(); await showSay('',`獲得了 ${ITEMS[c.item].name} ×${c.n||1}！`); break;
    case 'take': remItem(c.item,c.n||1); break;
    case 'gold': G.gold=Math.max(0,G.gold+c.n); if(c.n>0){ sfx('gold'); await showSay('',`獲得了 ${c.n} 文錢！`); } break;
    case 'join': joinParty(c.who); await playBanner(`${CHARS[c.who].name} 加入隊伍！`,'今後同行，禍福與共。','#8ae0a0'); break;
    case 'leave': G.party=G.party.filter(p=>p.key!==c.who); syncFollowers(); break;
    case 'healall': G.party.forEach(p=>{p.hp=p.maxhp;p.mp=p.maxmp;}); break;
    case 'learn': { const ch=G.party.find(p=>p.key===c.who)||G.allChars[c.who];
      if(ch&&!ch.skills.includes(c.skill)){ ch.skills.push(c.skill);
        await playBanner(`仙術「${SKILLS[c.skill].name}」`,`${ch.name} 習得了新仙術！`); } break; }
    case 'battle': { const r=await startBattle(c.group,{event:true,solo:c.solo});
      if(G.mode!=='gameover') G.mode='event';
      if(r==='win'){ await execCmds(c.win); }
      else if(r==='lose'){ if(c.lose) await execCmds(c.lose); else { gameOver(); throw STOP; } }
      break; }
    case 'stop': throw STOP;
    case 'warp': await warpTo(c.map,c.x,c.y,c.dir||'down'); break;
    case 'entry': { const e=MAPS[c.map].entry; await warpTo(c.map,e.x,e.y,e.dir||'down'); break; }
    case 'npcmove': { const n=findNpc(c.id); if(!n) break;
      for(const s of c.path){ const d={U:'up',D:'down',L:'left',R:'right'}[s]; if(!d) continue;
        n.dir=d; const [dx,dy]=DIRV[d]; n.x+=dx; n.y+=dy;
        for(let i=0;i<16;i++){ n.px+=dx*2; n.py+=dy*2; await nextFrame(); }
        n.px=n.x*TS; n.py=n.y*TS; }
      break; }
    case 'face': { if(c.id==='player'){ G.player.dir=c.dir; } else { const n=findNpc(c.id); if(n) n.dir=c.dir; } break; }
    case 'hidenpc': G.hiddenNpc.add(c.id); break;
    case 'shownpc': G.hiddenNpc.delete(c.id); break;
    case 'wait': await sleep(c.ms||500); break;
    case 'music': playMusic(c.id); break;
    case 'sfx': sfx(c.id); break;
    case 'fade': await fadeTo(1,400); await sleep(250); await fadeTo(0,400); break;
    case 'shake': G.shake=26; await sleep(450); break;
    case 'shop': await shopUI(c.items); break;
    case 'rest': await fadeTo(1,500); G.party.forEach(p=>{p.hp=p.maxhp;p.mp=p.maxmp;}); sfx('heal'); await sleep(650); await fadeTo(0,500);
      await showSay('','一夜好眠，眾人的體力與真氣都完全恢復了！'); break;
    case 'ending': await endingSeq(c.lines||[]); throw STOP;
    default: console.warn('未知事件指令', c);
  }
}

/* ---------- 橫幅特效（習得技能 / 入隊 等慶祝演出） ---------- */
async function playBanner(title,sub,col){
  sfx('lvup');
  G.banner={title,sub,col:col||'#f0d878',t:0,dur:104};
  while(G.banner&&G.banner.t<G.banner.dur){ G.banner.t++; await nextFrame(); }
  G.banner=null;
}
function drawBannerFx(){
  const b=G.banner; if(!b) return;
  const p=b.t/b.dur;
  const env=p<.12?p/.12:p>.85?(1-p)/.15:1;
  ctx.fillStyle=`rgba(0,0,16,${.52*env})`; ctx.fillRect(0,0,640,400);
  ctx.save(); ctx.translate(320,178); ctx.rotate(b.t/56);
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);
    const gr=ctx.createLinearGradient(0,0,250,0);
    gr.addColorStop(0,`rgba(240,210,100,${.20*env})`); gr.addColorStop(1,'rgba(240,210,100,0)');
    ctx.fillStyle=gr;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(250,-15); ctx.lineTo(250,15); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const R=srand(99);
  for(let i=0;i<20;i++){
    const sx=110+R()*420, ph=R()*160;
    const sy=312-((b.t*1.4+ph)%230);
    ctx.fillStyle=`rgba(255,230,140,${(.3+.6*R())*env})`;
    ctx.fillRect(sx,sy,3,3);
  }
  ctx.strokeStyle=`rgba(200,160,64,${env})`; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(150,138); ctx.lineTo(490,138); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150,234); ctx.lineTo(490,234); ctx.stroke();
  txt('◆',136,130,'#c8a040',15); txt('◆',504,130,'#c8a040',15,'right');
  txt('◆',136,226,'#c8a040',15); txt('◆',504,226,'#c8a040',15,'right');
  const z=Math.min(1,p*4), ease=1-Math.pow(1-z,3);
  ctx.save();
  ctx.globalAlpha=Math.min(1,env+.2);
  ctx.shadowColor=b.col; ctx.shadowBlur=24;
  txt(b.title,320,152-(1-ease)*26,b.col,Math.round(16+20*ease),'center',true);
  ctx.restore();
  if(b.sub){ ctx.globalAlpha=env; txt(b.sub,320,202,'#f0ead0',16,'center'); ctx.globalAlpha=1; }
}
/* ---------- 獲得物品光點 ---------- */
function spawnGiveFx(){
  if(!MAPS[G.map]) return;
  const [cx,cy]=camera(); const p=G.player;
  const x=p.px-cx+16, y=p.py-cy+2;
  for(let i=0;i<16;i++) G.expParts.push({x:x+(Math.random()-.5)*28, y:y+Math.random()*12,
    vx:(Math.random()-.5)*.8, vy:-(.7+Math.random()*1.3), life:46+Math.random()*24, tot:70,
    col:Math.random()<.6?'#ffd860':'#fff4c0'});
}
function drawExpParts(){
  for(const p of G.expParts){ p.x+=p.vx; p.y+=p.vy; p.life--; }
  G.expParts=G.expParts.filter(p=>p.life>0);
  for(const p of G.expParts){
    ctx.globalAlpha=Math.min(1,p.life/p.tot*1.6);
    ctx.fillStyle=p.col; ctx.fillRect(p.x,p.y,3,3);
  }
  ctx.globalAlpha=1;
}

/* ---------- 對話 / 選項 / 商店 ---------- */
const PORTRAIT_MAP={
  '李逍遙':'xiaoyao','趙靈兒':'linger','靈兒':'linger','林月如':'yueru','月如':'yueru',
  '酒劍仙':'jiujian','姥姥':'grandma','李大娘':'aunt','嬸嬸':'aunt','林天南':'lintiannan',
  '拜月教主':'baiyue','拜月教徒':'bandit','護衛':'guard','家丁':'guard','客棧老闆':'innkeep',
  '雜貨鋪老闆':'shop','藥鋪老闆':'shop','侍女':'maid','賣花姑娘':'maid','小石頭':'kid','小乞兒':'kid',
  '街坊':'vill1','王大嬸':'vill1','老書生':'vill2','酒客':'vill2','老漁夫':'vill3','老丈':'vill3',
  '阿奴':'anu','小阿奴':'anu','聖姑':'grandma','女飛賊':'feizei','毒娘子':'duniang',
};
function showSay(who,text){
  if(CHARS[who]) who=CHARS[who].name;   // 劇本若誤用角色鍵，轉成顯示名
  return new Promise(res=>{ G.dlg={who,text,n:0,resolve:res}; });
}
function showChoice(q,opts){
  return new Promise(res=>{
    if(q) G.dlg={who:'',text:q,n:q.length,resolve:null};
    G.choice={opts,sel:0,resolve:res};
  });
}
function shopUI(itemIds){
  return new Promise(res=>{ G.shop={items:itemIds.filter(i=>ITEMS[i]),sel:0,resolve:res,msg:'歡迎光臨！要買點什麼？'}; });
}
function dlgKey(k){
  if(k!=='ok') return;
  if(G.dlg.n<G.dlg.text.length){ G.dlg.n=G.dlg.text.length; return; }
  if(G.dlg.resolve){ const r=G.dlg.resolve; G.dlg=null; sfx('ok'); r(); }
}
function choiceKey(k){
  const c=G.choice;
  if(k==='up'){ c.sel=(c.sel+c.opts.length-1)%c.opts.length; sfx('cur'); }
  else if(k==='down'){ c.sel=(c.sel+1)%c.opts.length; sfx('cur'); }
  else if(k==='ok'){ const r=c.resolve,s=c.sel; G.choice=null; G.dlg=null; sfx('ok'); r(s); }
}
function shopKey(k){
  const s=G.shop;
  if(k==='up'){ s.sel=(s.sel+s.items.length-1)%s.items.length; sfx('cur'); }
  else if(k==='down'){ s.sel=(s.sel+1)%s.items.length; sfx('cur'); }
  else if(k==='ok'){
    const it=ITEMS[s.items[s.sel]];
    if(G.gold>=it.price){ G.gold-=it.price; addItem(s.items[s.sel]); sfx('gold'); s.msg=`買下了 ${it.name}！多謝惠顧～`; }
    else { sfx('cancel'); s.msg='哎呀，客倌的錢不夠呢。'; }
  }
  else if(k==='cancel'){ const r=s.resolve; G.shop=null; sfx('cancel'); r(); }
}

/* ---------- 探索 ---------- */
function interact(){
  const p=G.player, [dx,dy]=DIRV[p.dir];
  let fx=p.x+dx, fy=p.y+dy;
  let npc=visibleNpcs().find(n=>n.x===fx&&n.y===fy);
  if(!npc){ // 隔著櫃台/桌子也能對話
    const m=MAPS[G.map];
    if(fy>=0&&fx>=0&&fy<m.h&&fx<m.w&&(m.tiles[fy][fx]===15||m.tiles[fy][fx]===12))
      npc=visibleNpcs().find(n=>n.x===fx+dx&&n.y===fy+dy);
  }
  if(npc){
    if(npc.sprite!=='chest'&&npc.sprite!=='chestopen') npc.dir=OPP[p.dir];
    const evs=npc.event?EVENTS[npc.event]:npc.ev;
    if(evs) startEvent(evs);
  }
}
async function onStep(){
  const m=MAPS[G.map], p=G.player;
  const tr=(m.triggers||[]).find(t=>t.x===p.x&&t.y===p.y&&checkCond(t.cond));
  if(tr){
    if(tr.warp){ G.lock=true; sfx('door'); await warpTo(tr.warp.map,tr.warp.x,tr.warp.y,tr.warp.dir); G.lock=false; return; }
    if(tr.event||tr.ev){ startEvent(tr.event?EVENTS[tr.event]:tr.ev); return; }
  }
  if(m.encounter&&!G.evtBusy&&Math.random()<m.encounter.rate){
    const grp=m.encounter.groups[(Math.random()*m.encounter.groups.length)|0];
    const r=await startBattle(grp,{});
    if(r==='lose') gameOver(); else if(G.mode==='battle'||G.mode==='explore') G.mode='explore';
  }
}
function updateExplore(){
  const p=G.player;
  if(G.lock||G.evtBusy||!MAPS[G.map]) return;
  if(p.moving){
    const spd=4;
    p.px+=Math.sign(p.tx*TS-p.px)*Math.min(spd,Math.abs(p.tx*TS-p.px));
    p.py+=Math.sign(p.ty*TS-p.py)*Math.min(spd,Math.abs(p.ty*TS-p.py));
    if(p.px===p.tx*TS&&p.py===p.ty*TS){ p.x=p.tx; p.y=p.ty; p.moving=false; onStep(); }
    return;
  }
  let d=null;
  if(keys.up)d='up'; else if(keys.down)d='down'; else if(keys.left)d='left'; else if(keys.right)d='right';
  if(d){
    p.dir=d;
    const [dx,dy]=DIRV[d], nx=p.x+dx, ny=p.y+dy;
    if(walkableAt(nx,ny)){
      G.trail.unshift({x:p.x,y:p.y});
      if(G.trail.length>8) G.trail.pop();
      p.tx=nx; p.ty=ny; p.moving=true;
    }
  }
}

/* ---------- 主選單（Esc） ---------- */
function pushMenu(m){ G.menus.push(m); }
function popMenu(){ G.menus.pop(); if(!G.menus.length&&G.mode==='menu') G.mode='explore'; }
function closeAllMenus(){ G.menus=[]; if(G.mode==='menu') G.mode='explore'; }
function listMenu(o){
  return { sel:0,
    onKey(k){
      const its=o.items();
      if(k==='up'){ this.sel=(this.sel+its.length-1)%its.length; sfx('cur'); }
      else if(k==='down'){ this.sel=(this.sel+1)%its.length; sfx('cur'); }
      else if(k==='ok'){ const it=its[this.sel]; if(!it||it.disabled){ sfx('cancel'); return; } sfx('ok'); it.fn&&it.fn(it,this.sel); }
      else if(k==='cancel'){ sfx('cancel'); o.onCancel?o.onCancel():popMenu(); }
    },
    draw(){ drawListWin(o.x,o.y,o.w,o.items().map(it=>({...it})),this.sel,o.title); }
  };
}
function openMenu(){
  G.mode='menu';
  G.menus=[listMenu({x:472,y:18,w:152,title:null,onCancel:closeAllMenus,items:()=>[
    {label:'狀　態', fn:()=>pushMenu(statusView())},
    {label:'仙　術', fn:()=>pushMenu(magicCharMenu())},
    {label:'物　品', fn:()=>pushMenu(itemMenu())},
    {label:'存　檔', fn:()=>pushMenu(confirmMenu('要記錄進度嗎？',()=>{ doSave(); toast('存檔完成！'); closeAllMenus(); }))},
    {label:'讀　檔', disabled:!localStorage.getItem(SAVE_KEY), fn:()=>pushMenu(confirmMenu('要讀取進度嗎？',()=>{ closeAllMenus(); doLoad(); }))},
    {label:'回標題', fn:()=>pushMenu(confirmMenu('回到標題畫面？（未存檔進度將消失）',()=>{ closeAllMenus(); toTitle(); }))},
  ]})];
}
function confirmMenu(q,yes){
  const m=listMenu({x:200,y:170,w:240,title:q.length>14?null:q,onCancel:popMenu,items:()=>[
    {label:'是', fn:()=>{ popMenu(); yes(); }},
    {label:'否', fn:()=>popMenu()},
  ]});
  m.q=q;
  const od=m.draw.bind(m);
  m.draw=()=>{ if(q.length>14){ winBox(120,120,400,40); txt(q,320,132,'#f0d060',15,'center'); } od(); };
  return m;
}
function statusView(){
  return { idx:0,
    onKey(k){
      if(k==='left'){ this.idx=(this.idx+G.party.length-1)%G.party.length; sfx('cur'); }
      else if(k==='right'){ this.idx=(this.idx+1)%G.party.length; sfx('cur'); }
      else if(k==='cancel'||k==='ok'){ sfx('cancel'); popMenu(); }
    },
    draw(){
      const ch=G.party[this.idx]; if(!ch) return;
      winBox(120,60,400,280);
      txt(`${ch.name}`,320,80,'#f0d060',24,'center',true);
      txt(`◀ ${this.idx+1}/${G.party.length} ▶`,320,110,'#998',13,'center');
      drawFace(ctx,130,135,ch.sprite,76);
      const L=250,V=370,y0=135,dy=24;
      const rows=[['等　級',ch.lv],['體　力',`${ch.hp} / ${ch.maxhp}`],['真　氣',`${ch.mp} / ${ch.maxmp}`],
        ['武　術',ch.atk],['靈　力',ch.mag],['防　禦',ch.def],['身　法',ch.spd],['吉　運',ch.luk]];
      rows.forEach((r,i)=>{ txt(r[0],L,y0+i*dy,'#c8c8a0',15); txt(String(r[1]),V,y0+i*dy,'#fff',15,'right'); });
      txt(`再 ${Math.max(0,expNeed(ch.lv+1)-ch.exp)} 點經驗升級`,320,326,'#8a9',13,'center');
    }
  };
}
function itemMenu(){
  return listMenu({x:300,y:18,w:200,title:'物品',onCancel:popMenu,items:()=>{
    const ids=Object.keys(G.items);
    if(!ids.length) return [{label:'（空空如也）',disabled:true}];
    return ids.map(id=>({label:ITEMS[id].name, right:'×'+G.items[id], id,
      fn:(it)=>{
        const def=ITEMS[it.id];
        if(def.type==='key'){ toast(def.desc||'重要物品，無法使用。'); return; }
        pushMenu(targetMenu(it.id));
      }}));
  }});
}
function applyItemTo(id,ch){
  const def=ITEMS[id];
  if(def.type==='revive'){ if(ch.hp>0){ toast(`${ch.name} 不需要復活。`); return false; }
    ch.hp=Math.max(1,Math.floor(ch.maxhp*(def.rate||.5))); }
  else { if(ch.hp<=0){ toast(`${ch.name} 已倒下，需要還魂香。`); return false; }
    if(def.hp) ch.hp=Math.min(ch.maxhp,ch.hp+def.hp);
    if(def.mp) ch.mp=Math.min(ch.maxmp,ch.mp+def.mp);
    if(def.type==='both'&&!def.hp){ ch.hp=ch.maxhp; ch.mp=ch.maxmp; } }
  sfx('heal'); remItem(id); toast(`${ch.name} 使用了 ${def.name}。`);
  return true;
}
function targetMenu(itemId){
  return listMenu({x:140,y:150,w:230,title:'使用對象',onCancel:popMenu,items:()=>
    G.party.map(ch=>({label:`${ch.name}`, right:`${ch.hp}/${ch.maxhp}`,
      fn:()=>{ if(applyItemTo(itemId,ch)){ if(!(G.items[itemId]>0)) popMenu(); } }}))
  });
}
function magicCharMenu(){
  return listMenu({x:300,y:18,w:200,title:'仙術──施術者',onCancel:popMenu,items:()=>
    G.party.map(ch=>({label:ch.name, right:`氣${ch.mp}`, disabled:ch.hp<=0||!ch.skills.some(s=>SKILLS[s].kind==='heal'),
      fn:()=>pushMenu(magicListMenu(ch))}))
  });
}
function magicListMenu(caster){
  return listMenu({x:280,y:120,w:220,title:'選擇仙術',onCancel:popMenu,items:()=>
    caster.skills.filter(s=>SKILLS[s].kind==='heal').map(s=>({label:SKILLS[s].name, right:'氣'+SKILLS[s].mp, s,
      disabled:caster.mp<SKILLS[s].mp&&!G.god,
      fn:(it)=>pushMenu(healTargetMenu(caster,it.s))}))
  });
}
function healTargetMenu(caster,skillId){
  return listMenu({x:120,y:170,w:230,title:'施術對象',onCancel:popMenu,items:()=>
    G.party.map(ch=>({label:ch.name, right:`${ch.hp}/${ch.maxhp}`, disabled:ch.hp<=0,
      fn:()=>{
        const sk=SKILLS[skillId];
        if(caster.mp<sk.mp&&!G.god){ toast('真氣不足！'); return; }
        if(!G.god) caster.mp-=sk.mp;
        const heal=Math.floor(caster.mag*(sk.coef||1)+(sk.power||0));
        ch.hp=Math.min(ch.maxhp,ch.hp+heal);
        sfx('heal'); toast(`${sk.name}！${ch.name} 恢復了 ${heal} 點體力。`);
      }}))
  });
}

/* ---------- 存檔 ---------- */
function doSave(){
  const chars={};
  for(const k in G.allChars){ const c=G.allChars[k]; chars[k]={lv:c.lv,exp:c.exp,hp:c.hp,mp:c.mp,skills:c.skills}; }
  const data={v:1,flags:G.flags,gold:G.gold,items:G.items,chars,party:G.party.map(p=>p.key),
    map:G.map,x:G.player.x,y:G.player.y,dir:G.player.dir};
  localStorage.setItem(SAVE_KEY,JSON.stringify(data));
}
function doLoad(){
  const raw=localStorage.getItem(SAVE_KEY); if(!raw){ toast('沒有存檔。'); return false; }
  try{
    const d=JSON.parse(raw);
    G.flags=d.flags||{}; G.gold=d.gold||0; G.items=d.items||{};
    G.allChars={};
    for(const k in d.chars){ const s=d.chars[k]; const c=makeChar(k,s.lv); c.exp=s.exp; c.hp=s.hp; c.mp=s.mp; c.skills=s.skills.slice(); G.allChars[k]=c; }
    G.party=d.party.map(k=>G.allChars[k]).filter(Boolean);
    syncFollowers();
    G.mode='explore'; G.evtBusy=false; G.menus=[];
    warpTo(d.map,d.x,d.y,d.dir);
    toast('讀取完成！');
    return true;
  }catch(e){ console.error(e); toast('存檔毀損，無法讀取。'); return false; }
}

/* ---------- 標題 / Game Over / 結局 ---------- */
function toTitle(){ G.mode='title'; G.titleSel=0; G.titleHelp=false; G.evtBusy=false; G.dlg=null; G.choice=null; G.shop=null; G.menus=[]; playMusic('title'); }
async function newGame(){
  if(G._starting) return;
  G._starting=true; G.mode='boot';     // 'boot' 模式不接受任何按鍵，杜絕標題畫面連打造成的多重啟動競態
  await fadeTo(1,400);
  G.flags={}; G.gold=INIT.gold; G.items={...INIT.items};
  G.allChars={}; G.party=[]; INIT.party.forEach(joinParty);
  G.mode='explore';
  await warpTo(START.map,START.x,START.y,START.dir,false);
  await fadeTo(0,400);
  G._starting=false;
}
function titleKey(k){
  if(G.titleHelp){ if(k==='ok'||k==='cancel'){ sfx('cancel'); G.titleHelp=false; } return; }
  const has=!!localStorage.getItem(SAVE_KEY);
  const n=3;
  if(k==='up'){ G.titleSel=(G.titleSel+n-1)%n; sfx('cur'); }
  else if(k==='down'){ G.titleSel=(G.titleSel+1)%n; sfx('cur'); }
  else if(k==='ok'){
    sfx('ok');
    if(G.titleSel===0) newGame();
    else if(G.titleSel===1){ if(has) doLoad(); else sfx('cancel'); }
    else G.titleHelp=true;
  }
}
function gameOver(){
  G.mode='gameover'; G.goSel=0; playMusic('sad');
}
function gameoverKey(k){
  const has=!!localStorage.getItem(SAVE_KEY);
  if(k==='up'||k==='down'){ G.goSel=1-G.goSel; sfx('cur'); }
  else if(k==='ok'){ sfx('ok'); if(G.goSel===0&&has){ doLoad(); } else toTitle(); }
}
async function endingSeq(lines){
  G.mode='ending'; playMusic('ending');
  G.ending={lines,y:420};
  const total=lines.length*30+460;
  while(G.ending.y>420-total){ G.ending.y-=(keys.ok?2.2:0.55); await nextFrame(); if(G.mode!=='ending') return; }
  await sleep(1200); await fadeTo(1,1000);
  toTitle(); G.ending=null;
  await fadeTo(0,600);
}

/* ---------- 作弊：跳關 ---------- */
const CHAPTERS=[
  {ch:0,  place:'余杭鎮 · 客棧打工',   map:'inn1',     party:[['xiaoyao',1]], gold:100},
  {ch:1,  place:'余杭鎮 · 學成御劍',   map:'yuhang',   party:[['xiaoyao',2]], sk:{xiaoyao:['yujian']}, gold:150},
  {ch:2,  place:'仙靈島 · 尋找靈藥',   map:'island',   party:[['xiaoyao',3]], sk:{xiaoyao:['yujian']}, gold:200},
  {ch:4,  place:'水月宮 · 靈兒同行',   map:'island',   party:[['xiaoyao',4],['linger',4]], sk:{xiaoyao:['yujian']}, items:{lingyao:1}, gold:300},
  {ch:5,  place:'蘇州城 · 比武招親',   map:'suzhou',   party:[['xiaoyao',5],['linger',5]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:500},
  {ch:6,  place:'悅來客棧 · 月如入隊', map:'suzinn',   party:[['xiaoyao',6],['linger',6],['yueru',6]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:700},
  {ch:7,  place:'鎖妖塔 · 救回靈兒',   map:'tower1',   party:[['xiaoyao',8],['yueru',8]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:900},
  {ch:8,  place:'白河村 · 將軍塚',     map:'baihe',    party:[['xiaoyao',11],['linger',11],['yueru',11]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:1600},
  {ch:9,  place:'鬼陰山 · 石長老',     map:'guiyin',   party:[['xiaoyao',12],['linger',12],['yueru',12]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:2200},
  {ch:10, place:'揚州城 · 女飛賊',     map:'yangzhou', party:[['xiaoyao',13],['yueru',13]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1}, gold:2800},
  {ch:11, place:'蛤蟆山 · 阿奴入隊',   map:'hama',     party:[['xiaoyao',13],['yueru',13]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1,f_anu:0}, gold:3000},
  {ch:12, place:'京城 · 黑蜘蛛森林',   map:'jingcheng',party:[['xiaoyao',14],['yueru',14],['anu',14]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1,f_anu:1}, gold:4000},
  {ch:13, place:'靈山聖姑 · 大理城',   map:'lingshan', party:[['xiaoyao',15],['yueru',15],['anu',15]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1,f_anu:1}, gold:5000},
  {ch:14, place:'南詔城 · 水底迷宮',   map:'nanzhao',  party:[['xiaoyao',16],['yueru',16],['anu',16]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1,f_anu:1}, gold:6000},
  {ch:15, place:'地下宮殿 · 最終決戰', map:'digong',   party:[['xiaoyao',16],['yueru',16],['anu',16]], sk:{xiaoyao:['yujian']}, fl:{f_cure:1,f_anu:1}, gold:7000},
];
function baselineItems(ch){
  if(ch<=2) return {shuerguo:3,jinchuang:2};
  if(ch<=6) return {jinchuang:5,huanshendan:2,huanhunxiang:1};
  if(ch<=10) return {jinchuang:8,fengwangmi:4,huanshendan:3,huanhunxiang:2};
  return {fengwangmi:6,xianlu:4,huanshendan:4,huanhunxiang:3,jiuzhuan:1};
}
async function jumpChapter(c){
  G.cheat=null; G.lock=true;
  G.flags=Object.assign({f_intro:1, ch:c.ch}, c.fl||{});
  G.gold=c.gold||100;
  G.items=Object.assign(baselineItems(c.ch), c.items||{});
  G.allChars={}; G.party=[];
  for(const [key,lv] of c.party){
    const ch=makeChar(key,lv);
    (c.sk&&c.sk[key]||[]).forEach(s=>{ if(SKILLS[s]&&!ch.skills.includes(s)) ch.skills.push(s); });
    G.allChars[key]=ch; G.party.push(ch);
  }
  G.evtBusy=false; G.menus=[]; G.dlg=null; G.choice=null; G.shop=null; G.banner=null;
  G.mode='explore'; syncFollowers();
  const e=MAPS[c.map].entry; G.lock=false;
  await warpTo(c.map, e.x, e.y, e.dir);
  toast('已跳至：'+c.place);
}
function openCheat(){ sfx('ok'); G.cheat={sel:CHAPTERS.findIndex(c=>c.ch===(G.flags.ch||0))}; if(G.cheat.sel<0)G.cheat.sel=0; }
function cheatKey(k){
  const c=G.cheat;
  if(k==='up'){ c.sel=(c.sel+CHAPTERS.length-1)%CHAPTERS.length; sfx('cur'); }
  else if(k==='down'){ c.sel=(c.sel+1)%CHAPTERS.length; sfx('cur'); }
  else if(k==='ok'){ jumpChapter(CHAPTERS[c.sel]); }
  else if(k==='cancel'){ sfx('cancel'); G.cheat=null; }
}
function drawCheat(){
  ctx.fillStyle='rgba(0,0,8,.74)'; ctx.fillRect(0,0,640,400);
  const n=CHAPTERS.length, rh=22, x=120, w=400, h=n*rh+50, y=(400-h)/2;
  winBox(x,y,w,h);
  txt('★ 跳關作弊 ★',x+w/2,y+12,'#f0d060',17,'center',true);
  txt('↑↓ 選擇　確認 跳關　取消 關閉',x+w/2,y+32,'#8a9',12,'center');
  CHAPTERS.forEach((c,i)=>{
    const yy=y+48+i*rh, on=i===G.cheat.sel;
    const lv=Math.max(...c.party.map(p=>p[1]));
    if(on){ ctx.fillStyle='rgba(200,160,64,.28)'; ctx.fillRect(x+8,yy-1,w-16,rh); txt('▶',x+12,yy,'#f0d060',14); }
    txt(String(i+1).padStart(2,'0'), x+30, yy, on?'#f0d060':'#8a8260', 14);
    txt(c.place, x+62, yy, on?'#fff8e0':'#d8d0b8', 14);
    txt('Lv'+lv, x+w-16, yy, on?'#9cd0a0':'#7a9a7e', 13, 'right');
  });
}

/* ---------- 鍵盤 ---------- */
const keys={};
function normKey(e){
  switch(e.key){
    case 'ArrowUp': case 'w': case 'W': return 'up';
    case 'ArrowDown': case 's': case 'S': return 'down';
    case 'ArrowLeft': case 'a': case 'A': return 'left';
    case 'ArrowRight': case 'd': case 'D': return 'right';
    case 'z': case 'Z': case 'Enter': case ' ': return 'ok';
    case 'x': case 'X': case 'Escape': return 'cancel';
    case 'm': case 'M': return 'music';
    case 'g': case 'G': return 'god';
    case 'v': case 'V': return 'view';
    case 'k': case 'K': return 'cheat';
  }
  return null;
}
window.addEventListener('keydown',e=>{
  ensureAudio();
  const k=normKey(e); if(!k) return;
  e.preventDefault();
  if(!keys[k]) onKeyPress(k);
  keys[k]=true;
});
window.addEventListener('keyup',e=>{ const k=normKey(e); if(k) keys[k]=false; });
function onKeyPress(k){
  if(k==='music'){ toast(toggleMusic()?'♪ 音樂：開':'♪ 音樂：關'); return; }
  if(k==='god'){ G.god=!G.god; sfx(G.god?'lvup':'cancel'); toast(G.god?'★ 無敵模式：開':'無敵模式：關'); return; }
  if(k==='view'){ G.iso=!G.iso; sfx('ok'); toast(G.iso?'視角：斜45°（類3D）':'視角：俯視'); return; }
  if(G.cheat){ cheatKey(k); return; }
  if(k==='cheat'){ if(G.mode==='title'||G.mode==='explore'||G.mode==='menu') openCheat(); return; }
  if(G.banner){ if(k==='ok') G.banner.t=Math.max(G.banner.t,G.banner.dur-10); return; }
  switch(G.mode){
    case 'title': titleKey(k); break;
    case 'explore':
      if(G.lock||G.evtBusy||!MAPS[G.map]) break;
      if(k==='ok') interact();
      else if(k==='cancel'){ sfx('ok'); openMenu(); }
      break;
    case 'event':
      if(G.shop) shopKey(k);
      else if(G.choice) choiceKey(k);
      else if(G.dlg) dlgKey(k);
      break;
    case 'menu': if(G.menus.length) G.menus[G.menus.length-1].onKey(k); break;
    case 'battle': battleKey(k); break;
    case 'gameover': gameoverKey(k); break;
  }
}

/* ---------- 繪製 ---------- */
function camera(){
  const m=MAPS[G.map], p=G.player;
  let cx=p.px+16-320, cy=p.py+16-200;
  cx=m.w*TS<=640 ? (m.w*TS-640)/2 : Math.max(0,Math.min(cx,m.w*TS-640));
  cy=m.h*TS<=400 ? (m.h*TS-400)/2 : Math.max(0,Math.min(cy,m.h*TS-400));
  if(G.shake>0){ cx+=(Math.random()-.5)*8; cy+=(Math.random()-.5)*8; }
  return [cx,cy];
}
/* ===== 類3D 斜45°渲染（地表剪切菱形、牆體擠出、人物直立） ===== */
const ISO_PRISM=new Set([4,17,19,20,23]);     // 擠出成立體稜柱的磚
const ISO_SIDE={4:['#7b7b83','#5a5a62'],17:['#4e4e59','#3c3c46'],19:['#36446a','#283450'],20:['#7b7b83','#5a5a62'],23:['#3e3e4a','#2e2e3a']};
const ISO_H=26;
function drawExploreIso(){
  const m=MAPS[G.map]; if(!m) return;
  const tNow=G.animT*16.7, p=G.player;
  const camX=(p.px-p.py)-320, camY=(p.px+p.py)/2+16-200;
  let shx=0, shy=0;
  if(G.shake>0){ shx=(Math.random()-.5)*8; shy=(Math.random()-.5)*8; }
  ctx.fillStyle='#06060c'; ctx.fillRect(0,0,640,400);
  const objs=[];
  // 地面層
  for(let y=0;y<m.h;y++) for(let x=0;x<m.w;x++){
    const ix=(x-y)*32-camX+shx, iy=(x+y)*16-camY+shy;
    if(ix<-80||ix>720||iy<-90||iy>470) continue;
    const id=m.tiles[y][x];
    if(ISO_PRISM.has(id)){ objs.push({s:x+y, prism:true, x, y, id, ix, iy}); continue; }
    ctx.setTransform(1,.5,-1,.5, ix, iy);
    drawTileAt(ctx, id, 0, 0, x, y, tNow);
  }
  ctx.setTransform(1,0,0,1,0,0);
  // 物件層：稜柱 + 角色，依對角線深度排序
  const ent=(px,py,f)=>objs.push({s:(px+py)/TS+0.45, f});
  for(const n of visibleNpcs()){
    const ix=(n.px+16)-(n.py+16)-camX+shx+0, iy=((n.px+16)+(n.py+16))/2-camY+shy;
    if(n.sprite==='chest'||n.sprite==='chestopen') ent(n.px,n.py,()=>drawChest(ctx,Math.round(ix-16),Math.round(iy+4),n.sprite==='chestopen'));
    else ent(n.px,n.py,()=>drawPerson(ctx,Math.round(ix-16),Math.round(iy-10),n.dir,n.wmoving?(G.animT>>3)&3:0,n.sprite));
  }
  G.followers.forEach((fl,i)=>{
    const ix=(fl.px+16)-(fl.py+16)-camX+shx, iy=((fl.px+16)+(fl.py+16))/2-camY+shy;
    objs.push({s:(fl.px+fl.py)/TS+0.45-0.001*(i+1), f:()=>drawPerson(ctx,Math.round(ix-16),Math.round(iy-10),fl.dir,fl.moving?(G.animT>>3)&3:0,fl.key)});
  });
  { const ix=(p.px+16)-(p.py+16)-camX+shx, iy=((p.px+16)+(p.py+16))/2-camY+shy;
    objs.push({s:(p.px+p.py)/TS+0.451, f:()=>drawPerson(ctx,Math.round(ix-16),Math.round(iy-10),p.dir,p.moving?(G.animT>>3)&3:0,'xiaoyao')}); }
  objs.sort((a,b)=>a.s-b.s);
  const isP=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&ISO_PRISM.has(m.tiles[y][x]);
  for(const o of objs){
    if(!o.prism){ o.f(); continue; }
    const {x,y,id,ix,iy}=o;
    const col=ISO_SIDE[id]||ISO_SIDE[4];
    ctx.fillStyle=col[1];
    ctx.beginPath(); ctx.moveTo(ix-32,iy+16); ctx.lineTo(ix,iy+32); ctx.lineTo(ix,iy+32-ISO_H); ctx.lineTo(ix-32,iy+16-ISO_H); ctx.closePath(); ctx.fill();
    ctx.fillStyle=col[0];
    ctx.beginPath(); ctx.moveTo(ix+32,iy+16); ctx.lineTo(ix,iy+32); ctx.lineTo(ix,iy+32-ISO_H); ctx.lineTo(ix+32,iy+16-ISO_H); ctx.closePath(); ctx.fill();
    ctx.setTransform(1,.5,-1,.5, ix, iy-ISO_H);
    drawTileAt(ctx, id, 0, 0, x, y, tNow);
    ctx.setTransform(1,0,0,1,0,0);
  }
  // 目標信標
  for(const o of objTriggers()){
    const bx=(o.x-o.y)*32-camX+shx, by=(o.x+o.y)*16+16-camY+shy;
    drawObjective(bx, by-6);
  }
  // 色調與粒子（沿用）
  let tint=null;
  if(m.music==='tower') tint='rgba(70,40,120,.14)';
  else if(m.battlebg==='hall') tint='rgba(255,190,110,.06)';
  else if(m.music==='island') tint='rgba(90,120,40,.08)';
  else if(m.music==='town'||m.music==='town2') tint='rgba(80,66,26,.10)';
  if(tint){ ctx.fillStyle=tint; ctx.fillRect(0,0,640,400); }
  drawAmbient();
  drawExpParts();
}
/* ---- 目標信標：標示「會觸發戰鬥」的劇情點，讓玩家在迷宮中找得到魔王 ---- */
function evtHasBattle(cmds){
  for(const c of cmds||[]){
    if(c.t==='battle') return true;
    if(c.then&&evtHasBattle(c.then)) return true;
    if(c.else&&evtHasBattle(c.else)) return true;
    if(c.win&&evtHasBattle(c.win)) return true;
    if(c.opts&&c.opts.some(o=>evtHasBattle(o.then))) return true;
  }
  return false;
}
function objTriggers(){
  const m=MAPS[G.map]; if(!m) return [];
  const out=[], seen=new Set();
  for(const tr of (m.triggers||[])){
    if(!tr.event||!checkCond(tr.cond)) continue;
    if(!EVENTS[tr.event]||!evtHasBattle(EVENTS[tr.event])) continue;
    const ev=tr.event; if(seen.has(ev)) continue; seen.add(ev);   // 同事件多格只標一次
    out.push({x:tr.x, y:tr.y});
  }
  return out;
}
function drawObjective(sx,sy){
  // 目標在畫面內 → 信標；在畫面外 → 邊緣指向箭頭
  if(sx>=16&&sx<=624&&sy>=20&&sy<=388) drawBeacon(sx,sy);
  else drawEdgeArrow(sx,sy);
}
function drawBeacon(sx,sy){
  const t=G.animT, pul=Math.sin(t/12)*0.5+0.5;
  ctx.save();
  ctx.strokeStyle=`rgba(240,80,90,${0.35+pul*0.4})`; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(sx,sy+10,14,7,0,0,6.2832); ctx.stroke();
  const grd=ctx.createLinearGradient(sx,sy-26,sx,sy+10);
  grd.addColorStop(0,'rgba(240,80,90,0)'); grd.addColorStop(1,`rgba(240,90,100,${0.18+pul*0.16})`);
  ctx.fillStyle=grd; ctx.fillRect(sx-7,sy-26,14,36);
  const by=sy-34-Math.abs(Math.sin(t/9))*5;
  ctx.font='bold 18px '+FONT; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#3a0a10'; ctx.fillText('！',sx+1,by+1);
  ctx.fillStyle='#ff5a64'; ctx.fillText('！',sx,by);
  ctx.textAlign='left'; ctx.restore();
}
function drawEdgeArrow(sx,sy){
  const cx=320,cy=200, dx=sx-cx, dy=sy-cy, ang=Math.atan2(dy,dx);
  // 與螢幕邊框（含邊距）求交點
  const mx=292, my=172;   // 半寬/半高（留邊）
  const tx=Math.abs(dx)<1e-3?Infinity:mx/Math.abs(dx);
  const ty=Math.abs(dy)<1e-3?Infinity:my/Math.abs(dy);
  const s=Math.min(tx,ty);
  const ex=cx+dx*s, ey=cy+dy*s;
  const pul=Math.sin(G.animT/12)*0.5+0.5;
  ctx.save(); ctx.translate(ex,ey); ctx.rotate(ang);
  ctx.fillStyle=`rgba(255,90,100,${0.6+pul*0.4})`;
  ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-6,-9); ctx.lineTo(-6,9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#3a0a10'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.restore();
  ctx.font='bold 12px '+FONT; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#ffb0b6'; ctx.fillText('魔王', cx+dx*s*0.9, cy+dy*s*0.9 - (dy>0?-14:14));
  ctx.textAlign='left';
}

function drawExplore(){
  const m=MAPS[G.map]; if(!m) return;
  if(G.iso){ drawExploreIso(); return; }
  const [cx,cy]=camera();
  const tNow=G.animT*16.7;
  ctx.fillStyle='#000'; ctx.fillRect(0,0,640,400);
  const x0=Math.max(0,Math.floor(cx/TS)), y0=Math.max(0,Math.floor(cy/TS));
  const x1=Math.min(m.w-1,Math.ceil((cx+640)/TS)), y1=Math.min(m.h-1,Math.ceil((cy+400)/TS));
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++)
    drawTileAt(ctx,m.tiles[y][x],Math.round(x*TS-cx),Math.round(y*TS-cy),x,y,tNow);
  const ents=visibleNpcs().map(n=>({py:n.py,f:()=>{
    if(n.sprite==='chest'||n.sprite==='chestopen') drawChest(ctx,Math.round(n.px-cx),Math.round(n.py-cy),n.sprite==='chestopen');
    else drawPerson(ctx,Math.round(n.px-cx),Math.round(n.py-cy),n.dir,n.wmoving?(G.animT>>3)&3:0,n.sprite);
  }}));
  G.followers.forEach((fl,i)=>{
    ents.push({py:fl.py-0.01*(i+1),f:()=>drawPerson(ctx,Math.round(fl.px-cx),Math.round(fl.py-cy),fl.dir,fl.moving?(G.animT>>3)&3:0,fl.key)});
  });
  const p=G.player;
  ents.push({py:p.py,f:()=>drawPerson(ctx,Math.round(p.px-cx),Math.round(p.py-cy),p.dir,p.moving?(G.animT>>3)&3:0,'xiaoyao')});
  ents.sort((a,b)=>a.py-b.py).forEach(e=>e.f());
  // 目標信標
  for(const o of objTriggers()) drawObjective(Math.round(o.x*TS-cx)+16, Math.round(o.y*TS-cy)+16);
  // 場景色調（室內暖光／鎖妖塔陰冷／仙靈島清新）
  let tint=null;
  if(m.music==='tower') tint='rgba(70,40,120,.14)';
  else if(m.battlebg==='hall') tint='rgba(255,190,110,.06)';
  else if(m.music==='island') tint='rgba(90,120,40,.08)';
  else if(m.music==='town'||m.music==='town2') tint='rgba(80,66,26,.10)';
  if(tint){ ctx.fillStyle=tint; ctx.fillRect(0,0,640,400); }
  drawAmbient();
  drawExpParts();
}
/* ---- 環境粒子（花瓣 / 紫色靈氣 / 微光） ---- */
function makeAmbient(map){
  const m=MAPS[map];
  let kind=null;
  if(map==='island'||map==='palace') kind='petal';
  else if(m.music==='tower') kind='mote';
  if(!kind) return null;
  const ps=[];
  for(let i=0;i<14;i++) ps.push({x:Math.random()*640, y:Math.random()*400, ph:Math.random()*6.28, sp:.3+Math.random()*.5});
  return {kind, ps};
}
function drawAmbient(){
  const a=G.amb; if(!a) return;
  for(const p of a.ps){
    if(a.kind==='petal'){
      p.y+=p.sp; p.x+=Math.sin(G.animT/40+p.ph)*.6-.15;
      if(p.y>404){ p.y=-6; p.x=Math.random()*640; }
      if(p.x<-6) p.x=646;
      ctx.fillStyle=(p.ph>3)?'#f0a8c0':'#f8d0dc';
      const w=2+((p.ph*7|0)%2)*2;
      ctx.fillRect(p.x, p.y, w, 3);
    } else {
      p.y-=p.sp*.7; p.x+=Math.sin(G.animT/60+p.ph)*.3;
      if(p.y<-4){ p.y=404; p.x=Math.random()*640; }
      const al=.35+Math.sin(G.animT/20+p.ph)*.25;
      ctx.fillStyle=`rgba(170,110,255,${al})`;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
  }
}
function drawDialog(){
  if(G.dlg){
    const d=G.dlg;
    const pk=d.who&&PORTRAIT_MAP[d.who];
    let tx0=26;
    if(pk){
      ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(18,18,118,118);   // 頭像投影
      drawFace(ctx,14,12,pk,114);
      tx0=146;
    }
    if(d.who) otxt(`${d.who}：`,tx0,16,'#58e898',20,true);
    d.n=Math.min(d.text.length,d.n+0.8);
    const wrapN=pk?26:33;
    const lines=wrapCJK(d.text.slice(0,Math.floor(d.n)),wrapN);
    lines.slice(0,4).forEach((l,i)=>otxt(l,tx0+14,48+i*28,'#f8f4ea',18));
    if(d.n>=d.text.length&&d.resolve&&(G.animT>>4)&1) otxt('▼',606,128,'#f0c030',18);
  }
  if(G.choice){
    const c=G.choice, w=180, h=c.opts.length*26+18;
    const cy0=170;
    winBox(444,cy0,w,h);
    c.opts.forEach((o,i)=>{
      if(i===c.sel){ ctx.fillStyle='rgba(200,160,64,.25)'; ctx.fillRect(452,cy0+8+i*26,w-16,22); txt('▶',454,cy0+10+i*26,'#f0d060',14); }
      txt(o,474,cy0+10+i*26,'#f0ead0',15);
    });
  }
  if(G.shop){
    const s=G.shop;
    winBox(60,40,360,s.items.length*26+50);
    txt('物品　　　　　　　價格　持有',80,52,'#c8c8a0',14);
    s.items.forEach((id,i)=>{
      const it=ITEMS[id], yy=78+i*26;
      if(i===s.sel){ ctx.fillStyle='rgba(200,160,64,.25)'; ctx.fillRect(70,yy-3,340,24); txt('▶',72,yy,'#f0d060',14); }
      txt(it.name,92,yy,'#f0ead0',15);
      txt(it.price+'文',310,yy,'#f0d060',15,'right');
      txt('×'+(G.items[id]||0),356,yy,'#8a9',14);
    });
    winBox(430,40,150,60); txt('所持金',505,52,'#c8c8a0',13,'center'); txt(G.gold+' 文',505,72,'#f0d060',16,'center');
    winBox(60,40+s.items.length*26+58,360,54);
    txt(s.msg,80,40+s.items.length*26+70,'#f0ead0',14);
    const sel=ITEMS[s.items[s.sel]];
    winBox(430,110,150,90); txt(wrapCJK(sel.desc||'',8)[0]||'',440,122,'#cdc',12); wrapCJK(sel.desc||'',9).slice(0,4).forEach((l,i)=>txt(l,440,122+i*18,'#cdc',12));
  }
}
function drawMenus(){
  // 左側隊伍面板
  winBox(14,18,250,G.party.length*64+16);
  G.party.forEach((ch,i)=>{
    const yy=28+i*64;
    drawFace(ctx,24,yy+2,ch.sprite,38);
    txt(ch.name,70,yy,ch.hp>0?'#f0ead0':'#a55',15,'left',true);
    txt('Lv'+ch.lv,160,yy,'#f0d060',13);
    txt(`體 ${ch.hp}/${ch.maxhp}`,70,yy+19,'#9c9',12);
    drawBar(146,yy+22,100,5,ch.hp/ch.maxhp,'hp');
    txt(`氣 ${ch.mp}/${ch.maxmp}`,70,yy+37,'#99c',12);
    drawBar(146,yy+40,100,5,ch.maxmp?ch.mp/ch.maxmp:0,'mp');
  });
  winBox(14,G.party.length*64+42,250,40);
  txt(`金錢　${G.gold} 文`,30,G.party.length*64+54,'#f0d060',15);
  G.menus.forEach(m=>m.draw());
}
function drawTitle(){
  const t=G.animT;
  const gr=ctx.createLinearGradient(0,0,0,400);
  gr.addColorStop(0,'#070718'); gr.addColorStop(.55,'#16164a'); gr.addColorStop(1,'#2a2a5e');
  ctx.fillStyle=gr; ctx.fillRect(0,0,640,400);
  // 星空
  const R=srand(7);
  for(let i=0;i<48;i++){ const x=R()*640,y=R()*230; ctx.fillStyle=(((t>>4)+i)%7)?'#8a92aa':'#fff'; ctx.fillRect(x,y,2,2); }
  // 月亮與月暈
  const halo=ctx.createRadialGradient(520,90,20,520,90,95);
  halo.addColorStop(0,'rgba(240,235,200,.35)'); halo.addColorStop(1,'rgba(240,235,200,0)');
  ctx.fillStyle=halo; ctx.fillRect(410,0,230,200);
  ctx.fillStyle='#ece8cc'; ctx.beginPath(); ctx.arc(520,90,38,0,7); ctx.fill();
  ctx.fillStyle='#d8d4b4'; ctx.beginPath(); ctx.arc(508,82,9,0,7); ctx.fill();
  ctx.fillStyle='#dcd8b8'; ctx.beginPath(); ctx.arc(532,102,6,0,7); ctx.fill();
  // 流雲（兩層視差）
  ctx.fillStyle='rgba(190,195,225,.13)';
  for(let i=0;i<3;i++){ const cxp=((t*0.25+i*260)%900)-130; const cy=60+i*38;
    ctx.fillRect(cxp,cy,120,8); ctx.fillRect(cxp+18,cy-6,76,6); ctx.fillRect(cxp+30,cy+8,66,5); }
  ctx.fillStyle='rgba(160,165,205,.09)';
  for(let i=0;i<2;i++){ const cxp=((t*0.12+i*420+200)%1000)-180; const cy=130+i*30;
    ctx.fillRect(cxp,cy,170,10); ctx.fillRect(cxp+28,cy-7,100,7); }
  // 遠山
  ctx.fillStyle='#10103a'; ctx.beginPath(); ctx.moveTo(0,400); ctx.lineTo(0,290);
  for(let x=0;x<=640;x+=40) ctx.lineTo(x,290-Math.sin(x/90)*50-((x*7)%37));
  ctx.lineTo(640,400); ctx.fill();
  // 寶塔剪影（鎖妖塔遠望）
  ctx.fillStyle='#0c0c30';
  const px0=92, py0=318;
  for(let f=0;f<5;f++){ const w=64-f*10, h=16; const yy=py0-f*22;
    ctx.fillRect(px0-w/2,yy-h,w,h);
    ctx.fillRect(px0-w/2-7,yy-h-4,w+14,5); }
  ctx.fillRect(px0-3,py0-5*22-12,6,10);
  // 近山
  ctx.fillStyle='#0a0a26'; ctx.beginPath(); ctx.moveTo(0,400); ctx.lineTo(0,340);
  for(let x=0;x<=640;x+=30) ctx.lineTo(x,330-Math.sin(x/60+2)*30);
  ctx.lineTo(640,400); ctx.fill();
  // 標題（光暈呼吸）
  ctx.save();
  ctx.shadowColor='#c8a040'; ctx.shadowBlur=14+Math.sin(t/26)*7;
  txt('仙劍奇俠傳',322,110,'#1a1208',58,'center',true);
  txt('仙劍奇俠傳',320,108,'#f0d878',58,'center',true);
  ctx.restore();
  txt('～ DOS 懷舊版 ～',320,180,'#c8b888',18,'center');
  // 飄落花瓣
  for(let i=0;i<12;i++){
    const sp=.4+(i%3)*.25;
    const fx=((i*173+t*sp+Math.sin(t/40+i)*16)%700)-30;
    const fy=((i*97+t*(sp+.35))%440)-20;
    ctx.fillStyle=i%2?'#f0a8c0':'#f8d0dc';
    ctx.fillRect(fx,fy,3+(i%2)*2,3);
  }
  if(G.titleHelp){
    winBox(130,66,380,280);
    txt('— 操 作 說 明 —',320,80,'#f0d060',17,'center',true);
    [['方向鍵 / WASD','移動、選擇'],['Z / Enter / 空白鍵','確認、調查、對話'],['X / Esc','取消、開啟選單'],['M','音樂開關'],['G','無敵模式'],['V','2D/2.5D 視角'],['K','跳關作弊']].forEach((r,i)=>{
      txt(r[0],170,108+i*25,'#9ac',13); txt(r[1],318,108+i*25,'#f0ead0',13);
    });
    txt('靠近人物按確認鍵交談，門口樓梯自動進出。',320,286,'#c8c8a0',12,'center');
    txt('旅途兇險，記得常存檔！',320,308,'#c8c8a0',12,'center');
    return;
  }
  const has=!!localStorage.getItem(SAVE_KEY);
  ['開始遊戲','讀取進度','操作說明'].forEach((s,i)=>{
    const y=246+i*36, seld=G.titleSel===i;
    if(seld){ txt('🗡',252,y,'#f0d060',16); }
    txt(s,320,y,(i===1&&!has)?'#666':(seld?'#f0d060':'#c8c8b0'),18,'center',seld);
  });
  txt('懷舊致敬之作　·　大宇資訊《仙劍奇俠傳》(1995)',320,378,'#667',11,'center');
}
function drawGameOver(){
  ctx.fillStyle='rgba(0,0,0,.82)'; ctx.fillRect(0,0,640,400);
  txt('勝敗乃兵家常事',320,120,'#c03030',34,'center',true);
  txt('大俠請重新來過',320,170,'#c8b888',22,'center');
  const has=!!localStorage.getItem(SAVE_KEY);
  ['讀取進度','回到標題'].forEach((s,i)=>{
    const y=250+i*34, seld=G.goSel===i;
    txt((seld?'▶ ':'　')+s,320,y,(i===0&&!has)?'#555':(seld?'#f0d060':'#999'),17,'center');
  });
}
function drawEnding(){
  ctx.fillStyle='#000'; ctx.fillRect(0,0,640,400);
  if(!G.ending) return;
  G.ending.lines.forEach((l,i)=>{
    const y=G.ending.y+i*30;
    if(y>-30&&y<430) txt(l,320,y,i===0?'#f0d060':'#d8d4c0',i===0?22:15,'center',i===0);
  });
}
function drawToasts(){
  if(G.mapToast&&G.mapToast.timer>0&&!G.dlg){
    G.mapToast.timer--;
    const a=Math.min(1,G.mapToast.timer/30);
    const slide=Math.min(1,(140-G.mapToast.timer)/12);
    const y=12-(1-slide)*20;
    ctx.globalAlpha=a;
    ctx.fillStyle='rgba(8,10,40,.85)'; ctx.fillRect(214,y,212,34);
    ctx.strokeStyle='#c8a040'; ctx.lineWidth=2; ctx.strokeRect(215,y+1,210,32);
    ctx.strokeStyle='#5a4a18'; ctx.lineWidth=1; ctx.strokeRect(219.5,y+5.5,201,23);
    txt('◆',206,y+9,'#c8a040',13); txt('◆',434,y+9,'#c8a040',13,'right');
    txt(G.mapToast.text,320,y+9,'#f0e0a0',15,'center',true);
    ctx.globalAlpha=1;
  }
  if(G.toast&&G.toast.timer>0){
    G.toast.timer--;
    winBox(160,52,320,36,.95);
    txt(G.toast.text,320,62,'#f0ead0',14,'center');
  }
}

/* ---------- 主迴圈 ---------- */
function update(){
  G.animT++;
  if(G.shake>0) G.shake--;
  if(G.fadeJob){
    const j=G.fadeJob; G.fadeA+=j.speed;
    if((j.speed>=0&&G.fadeA>=j.target)||(j.speed<0&&G.fadeA<=j.target)){ G.fadeA=j.target; G.fadeJob=null; j.res(); }
  }
  if(G.irisJob){
    const j=G.irisJob; G.irisR+=j.speed;
    if((j.speed>=0&&G.irisR>=j.target)||(j.speed<0&&G.irisR<=j.target)){ G.irisR=j.target; G.irisJob=null; j.res(); }
  }
  if(G.mode==='explore'){ updateExplore(); if(!G.evtBusy&&!G.lock) updateWander(); }
  if(MAPS[G.map]&&G.mode!=='battle') updateFollowers();
  if(G.mode==='battle'&&typeof updateBattle==='function') updateBattle();
  const fw=G.frameWaiters; G.frameWaiters=[]; fw.forEach(r=>r());
}
function draw(){
  switch(G.mode){
    case 'title': drawTitle(); break;
    case 'explore': case 'event': case 'menu':
      drawExplore();
      if(G.mode==='menu') drawMenus();
      drawDialog();
      break;
    case 'battle': drawBattle(); break;
    case 'gameover': drawExplore(); drawGameOver(); break;
    case 'ending': drawEnding(); break;
    case 'boot': ctx.fillStyle='#000'; ctx.fillRect(0,0,640,400); break;
  }
  if(G.cheat) drawCheat();
  if(G.banner) drawBannerFx();
  if(G.god&&G.mode!=='title'&&G.mode!=='ending'){
    const by=G.mode==='battle'?56:10;
    ctx.fillStyle='rgba(40,20,60,.8)'; ctx.fillRect(556,by,74,24);
    ctx.strokeStyle='#f0d060'; ctx.lineWidth=1; ctx.strokeRect(556.5,by+.5,73,23);
    txt('★ 無敵',593,by+5,'#f0d060',13,'center',true);
  }
  drawToasts();
  if(G.fadeA>0){ ctx.fillStyle=`rgba(0,0,0,${G.fadeA})`; ctx.fillRect(0,0,640,400); }
  if(G.irisR<1){
    ctx.save(); ctx.beginPath();
    ctx.rect(0,0,640,400);
    const _ir=Math.max(0,G.irisR*420); ctx.moveTo(320+_ir,200);
    ctx.arc(320,200,_ir,0,6.2832,true);
    ctx.fillStyle='#000'; ctx.fill('evenodd'); ctx.restore();
  }
}
function loop(){ requestAnimationFrame(loop); update(); draw(); }
