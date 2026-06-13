/* ============ 回合制戰鬥系統 ============ */
let BT=null;

function bUsableItem(id){ const d=ITEMS[id]; return d&&['heal','mp','both','revive'].includes(d.type); }
function bMsg(text,ms=900){
  BT.msg=text;
  return new Promise(res=>{
    BT.msgTimer=Math.ceil(ms/16.7);          // 以幀計時（updateBattle 倒數），Z 鍵可跳過
    BT.msgResolve=()=>{ BT.msgResolve=null; BT.msgTimer=0; res(); };
  });
}
function bUI(ui){ return new Promise(res=>{ BT.ui={...ui,resolve:(v)=>{ BT.ui=null; res(v); }}; }); }
function bChipW(){ return (BT&&BT.fighters.length>=4)?114:150; }
function bChipX(i){ return 8+i*(bChipW()+4); }
function bRowXY(i){ return [bChipX(i)+bChipW()*0.62, 322]; }
function bRowFx(i){ return [bChipX(i)+26, 332]; }
function bPop(x,y,t,col,size){ BT.pops.push({x,y,t:String(t),col,size:size||18,vy:-3.2,life:46}); }
function bSpawn(n,x,y,o={}){
  if(!BT) return;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.283, sp=(o.sp||2.4)*(.35+Math.random());
    const cols=Array.isArray(o.col)?o.col:[o.col||'#fff'];
    BT.parts.push({x:x+(Math.random()-.5)*(o.spread||24), y:y+(Math.random()-.5)*(o.spread||24),
      vx:Math.cos(a)*sp+(o.vx||0), vy:Math.sin(a)*sp+(o.vy||0),
      g:o.g!=null?o.g:.12, life:o.life||38, tot:o.life||38, size:o.size||3,
      col:cols[(Math.random()*cols.length)|0]});
  }
}

function physDmg(a,d,power=0,coef=1){
  let v=(a.atk*2-d.def+power)*coef*(0.85+Math.random()*0.3);
  let crit=Math.random()<a.luk*0.005;
  if(crit) v*=2;
  if(d.defend) v*=0.5;
  return {dmg:Math.max(1,Math.floor(v)),crit};
}
function magDmg(a,d,power=0,coef=1){
  let v=(a.mag*2+power-d.def*0.7)*coef*(0.85+Math.random()*0.3);
  if(d.defend) v*=0.5;
  return {dmg:Math.max(1,Math.floor(v)),crit:false};
}

async function startBattle(group,opts={}){
  const defs=(group||[]).map(id=>ENEMIES[id]).filter(Boolean);
  if(!defs.length) return 'win';
  const fighters=opts.solo?G.party.filter(p=>p.key===opts.solo):G.party;
  if(!fighters.length) return 'win';
  const n=defs.length;
  BT={
    enemies:defs.map((d,i)=>({edef:d,name:d.name,hp:d.hp,maxhp:d.hp,atk:d.atk,mag:d.mag,def:d.def,spd:d.spd,luk:d.luk,
      x:320+(i-(n-1)/2)*170, y:185, flash:0, defend:false})),
    fighters, opts, pops:[], parts:[], rings:[], fx:null, msg:'', msgResolve:null, ui:null, active:null, fled:false,
    bg:(MAPS[G.map]&&MAPS[G.map].battlebg)||'forest', t0:performance.now(),
  };
  const boss=defs.some(d=>d.boss);
  G.mode='battle';
  playMusic(boss?'boss':'battle');
  sfx('hit');
  for(let i=0;i<=22;i++){ BT.intro=i; await nextFrame(); }
  BT.intro=-1;
  await bMsg(boss?`${defs.map(d=>d.name).join('、')} 擋住了去路！`:`遭遇了 ${defs.map(d=>d.name).join('、')}！`,1100);

  let result=null;
  while(!result){
    BT.fighters.forEach(f=>f.defend=false);
    await collectCommands();
    if(BT.fled){ result='flee'; break; }
    const acts=[
      ...BT.cmds.map(c=>({spd:c.f.spd+Math.random()*4,c})),
      ...BT.enemies.filter(e=>e.hp>0).map(e=>({spd:e.spd+Math.random()*4,e})),
    ].sort((a,b)=>b.spd-a.spd);
    for(const a of acts){
      if(a.c) await doPlayerCmd(a.c); else await doEnemyTurn(a.e);
      if(!BT.enemies.some(e=>e.hp>0)){ result='win'; break; }
      if(!BT.fighters.some(f=>f.hp>0)){ result='lose'; break; }
    }
  }
  if(result==='win'&&!BT.fled){
    playMusic('victory');
    for(let i=0;i<48;i++) BT.parts.push({x:Math.random()*640, y:-10-Math.random()*90,
      vx:(Math.random()-.5)*.7, vy:1+Math.random()*1.5, g:.012, life:130, tot:130, size:3,
      col:['#ffd860','#ffffff','#f0a8c0','#9cd0ff'][i%4]});
    await bMsg('戰鬥勝利！',1100);
    const exp=BT.enemies.reduce((s,e)=>s+(e.edef.exp||0),0);
    const gold=BT.enemies.reduce((s,e)=>s+(e.edef.gold||0),0);
    if(exp>0){
      await bMsg(`獲得 ${exp} 點經驗、${gold} 文錢！`,1000);
      G.gold+=gold;
      for(const f of BT.fighters){
        if(f.hp<=0) continue;
        for(const m of addExp(f,exp)){
          sfx('lvup');
          if(m.lvup){
            const ri=BT.fighters.indexOf(f);
            const [fx2,fy2]=bRowFx(ri);
            bSpawn(18,fx2,fy2,{sp:1.4,vy:-1.4,g:-.004,life:46,col:['#ffd860','#fff','#ffe8a0']});
            const [px,py]=bRowXY(ri);
            bPop(px,py-34,'LEVEL UP!','#ffd860',16);
          }
          await bMsg(m.text,1000);
          if(m.skill) await playBanner(`「${SKILLS[m.skill].name}」`,`${f.name} 領悟了新絕技！`);
        }
      }
      for(const e of BT.enemies){
        if(e.edef.drop&&Math.random()<e.edef.drop.rate){ addItem(e.edef.drop.item); sfx('gold'); await bMsg(`拾獲了 ${ITEMS[e.edef.drop.item].name}！`,800); }
      }
    }
  }
  if(result==='lose') await bMsg('我方全軍覆沒……',1200);
  const mapMusic=MAPS[G.map]&&MAPS[G.map].music;
  if(mapMusic) playMusic(mapMusic);
  BT=null;
  return result;
}

/* 自動戰鬥：替一名隊員決定指令（補血優先，否則放技能/普攻） */
function autoDecide(f){
  const enemies=BT.enemies.map((e,i)=>({e,i})).filter(o=>o.e.hp>0);
  const allies=BT.fighters.filter(x=>x.hp>0);
  const aff=id=>f.mp>=SKILLS[id].mp||G.god;
  // 1) 補血：有同伴 HP<45% 且自己會治療術
  const healSks=f.skills.filter(s=>SKILLS[s].kind==='heal'&&aff(s));
  const hurt=allies.filter(a=>a.hp<a.maxhp*0.45).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp);
  if(healSks.length&&hurt.length){
    const team=healSks.find(s=>SKILLS[s].target==='allies');
    if(hurt.length>=2&&team) return {f,type:'skill',skill:team,target:null};
    const single=healSks.find(s=>SKILLS[s].target!=='allies')||healSks[0];
    const sk=SKILLS[single];
    return {f,type:'skill',skill:single,target:sk.target==='allies'?null:BT.fighters.indexOf(hurt[0])};
  }
  // 2) 危急且有復活/補血道具時用道具（僅在沒治療術的情況下偶爾）
  // 3) 攻擊：鎖血量最低的敵人；敵多放全體、真氣充足放單體強技
  const tgt=enemies.slice().sort((a,b)=>a.e.hp-b.e.hp)[0];
  const off=f.skills.filter(s=>{const k=SKILLS[s].kind;return (k==='phys'||k==='magic')&&aff(s);});
  const aoe=off.filter(s=>SKILLS[s].target==='all');
  const one=off.filter(s=>SKILLS[s].target!=='all');
  if(enemies.length>=2&&aoe.length) return {f,type:'skill',skill:aoe[aoe.length-1],target:null};
  if((G.god||f.mp>f.maxmp*0.4)&&one.length) return {f,type:'skill',skill:one[one.length-1],target:tgt?tgt.i:0};
  return {f,type:'attack',target:tgt?tgt.i:0};
}
async function autoPause(){ for(let i=0;i<9;i++) await nextFrame(); }

async function collectCommands(){
  BT.cmds=[];
  const fs=BT.fighters.filter(f=>f.hp>0);
  let i=0;
  while(i<fs.length){
    const f=fs[i]; BT.active=f;
    if(G.autoBattle){
      BT.msg=`${f.name}　▶ 自動`;
      BT.cmds.push(autoDecide(f)); i++;
      await autoPause();
      if(!G.autoBattle) { /* 中途被取消 → 後續改手動 */ }
      continue;
    }
    BT.msg=`${f.name}，請下指令。`;
    const main=await bUI({type:'list',x:480,y:286,w:152,compact:true,items:[
      {label:'攻擊'},
      {label:'仙術',disabled:!f.skills.length},
      {label:'物品',disabled:!Object.keys(G.items).some(bUsableItem)},
      {label:'防禦'},
      {label:'逃跑',disabled:!!BT.opts.event},
      {label:'自動'},
    ]});
    if(main==='cancel'){ if(i>0){ i--; BT.cmds.pop(); sfx('cancel'); } continue; }
    if(main===5){ G.autoBattle=true; sfx('ok'); toast('自動模式：開（戰鬥中按 X 取消）'); continue; }
    if(main===0){
      const t=await bUI({type:'etarget',sel:BT.enemies.findIndex(e=>e.hp>0)});
      if(t==='cancel') continue;
      BT.cmds.push({f,type:'attack',target:t}); i++;
    } else if(main===1){
      const sks=f.skills;
      const s=await bUI({type:'list',x:330,y:120,w:240,title:'仙術',items:sks.map(id=>({label:SKILLS[id].name,right:'氣'+SKILLS[id].mp,disabled:f.mp<SKILLS[id].mp&&!G.god}))});
      if(s==='cancel') continue;
      const sid=sks[s], sk=SKILLS[sid];
      let t=null;
      if(sk.kind==='heal'){
        if(sk.target!=='allies'){ t=await bUI({type:'atarget',sel:0,revive:false}); if(t==='cancel') continue; }
      } else if(sk.target==='one'){
        t=await bUI({type:'etarget',sel:BT.enemies.findIndex(e=>e.hp>0)}); if(t==='cancel') continue;
      }
      BT.cmds.push({f,type:'skill',skill:sid,target:t}); i++;
    } else if(main===2){
      const ids=Object.keys(G.items).filter(bUsableItem);
      const s=await bUI({type:'list',x:330,y:120,w:240,title:'物品',items:ids.map(id=>({label:ITEMS[id].name,right:'×'+G.items[id]}))});
      if(s==='cancel') continue;
      const t=await bUI({type:'atarget',sel:0,revive:ITEMS[ids[s]].type==='revive'});
      if(t==='cancel') continue;
      BT.cmds.push({f,type:'item',item:ids[s],target:t}); i++;
    } else if(main===3){
      BT.cmds.push({f,type:'defend'}); i++;
    } else if(main===4){
      const eSpd=Math.max(...BT.enemies.filter(e=>e.hp>0).map(e=>e.spd));
      const ch=Math.max(.25,Math.min(.9,.5+(f.spd-eSpd)*.03));
      if(G.god||Math.random()<ch){ BT.fled=true; sfx('flee'); await bMsg('三十六計，走為上策！',900); return; }
      BT.cmds.push({f,type:'wait'}); await bMsg('糟糕，沒能逃掉！',800); i++;
    }
  }
  BT.active=null;
}

function aliveEnemy(idx){
  if(idx!=null&&BT.enemies[idx]&&BT.enemies[idx].hp>0) return BT.enemies[idx];
  return BT.enemies.find(e=>e.hp>0)||null;
}
async function showFx(kind,targets){
  BT.fx={kind,targets,t:42,tot:42};
  sfx(kind==='heal'?'heal':'magic');
  for(let i=0;i<42;i++) await nextFrame();
  BT.fx=null;
}
async function enemyDie(e){
  e.hp=0; e.dying=38; e.dieTot=38;
  sfx('die'); G.shake=12;
  BT.rings.push({x:e.x, y:e.y-24, t:0, tot:26});
  bSpawn(30, e.x, e.y-30, {sp:3.4, spread:44, g:.13, life:50, size:4,
    col:['#ffffff','#ffd860','#c8c8d8','#9a8aa8','#f0a060']});
  for(let i=0;i<38;i++){ e.dying--; await nextFrame(); }
  await bMsg(`${e.name} 被消滅了！`,700);
}
async function doPlayerCmd(c){
  const f=c.f;
  if(f.hp<=0) return;
  if(c.type==='defend'){ f.defend=true; await bMsg(`${f.name} 凝神戒備。`,550); return; }
  if(c.type==='wait') return;
  if(c.type==='attack'){
    const t=aliveEnemy(c.target); if(!t) return;
    await bMsg(`${f.name} 揮劍攻擊！`,520);
    const {dmg,crit}=physDmg(f,t);
    t.flash=14; BT.slash={x:t.x,y:t.y,t:14}; sfx(crit?'crit':'hit');
    if(crit) await bMsg('會心一擊！',500);
    t.hp-=dmg; bPop(t.x,t.y-60,dmg,crit?'#f0d030':'#fff',crit?27:18);
    bSpawn(crit?16:9, t.x, t.y-30, {sp:3, g:.1, life:24, col:['#ffffff','#ffe080']});
    G.shake=crit?10:5;
    for(let i=0;i<14;i++) await nextFrame();
    if(t.hp<=0) await enemyDie(t);
    return;
  }
  if(c.type==='skill'){
    const sk=SKILLS[c.skill];
    if(f.mp<sk.mp&&!G.god){ await bMsg(`${f.name} 真氣不足！`,600); return; }
    if(!G.god) f.mp-=sk.mp;
    await bMsg(`${f.name} 使出「${sk.name}」！`,650);
    if(sk.kind==='heal'){
      const ts=sk.target==='allies'?BT.fighters.filter(x=>x.hp>0):[BT.fighters[c.target]||f];
      await showFx('heal',[]);
      for(const t of ts){ if(t.hp<=0) continue;
        const heal=Math.floor(t===null?0:(f.mag*(sk.coef||1)+(sk.power||0)));
        t.hp=Math.min(t.maxhp,t.hp+heal);
        { const [px,py]=bRowXY(BT.fighters.indexOf(t)); bPop(px,py,heal,'#60e080'); }
        { const [fx2,fy2]=bRowFx(BT.fighters.indexOf(t)); bSpawn(12,fx2,fy2,{sp:1.2,vy:-1,g:-.01,life:36,col:['#80f0a0','#d0ffe0','#ffe080']}); }
      }
      for(let i=0;i<16;i++) await nextFrame();
      return;
    }
    const ts=sk.target==='all'?BT.enemies.filter(e=>e.hp>0):[aliveEnemy(c.target)].filter(Boolean);
    await showFx(sk.fx||'fire',ts.map(t=>({x:t.x,y:t.y})));
    const fxCols={fire:['#f0a050','#ffe080'],thunder:['#f0f080','#fff'],water:['#80c0f0','#d0eaff'],wind:['#a0e8a0','#e0ffe0'],sword:['#e8e8ff','#9cd0ff']};
    for(const t of ts){
      const r=sk.kind==='phys'?physDmg(f,t,sk.power||0,sk.coef||1):magDmg(f,t,sk.power||0,sk.coef||1);
      t.flash=14; t.hp-=r.dmg; bPop(t.x,t.y-60,r.dmg,'#9cd0ff');
      bSpawn(10, t.x, t.y-30, {sp:2.6, g:.08, life:26, col:fxCols[sk.fx]||['#fff']});
    }
    G.shake=8;
    for(let i=0;i<14;i++) await nextFrame();
    for(const t of ts) if(t.hp<=0) await enemyDie(t);
    return;
  }
  if(c.type==='item'){
    const t=BT.fighters[c.target]; const d=ITEMS[c.item];
    if(!t||!d||!(G.items[c.item]>0)) return;
    if(d.type==='revive'){
      if(t.hp>0){ await bMsg(`${t.name} 不需要復活。`,600); return; }
      t.hp=Math.max(1,Math.floor(t.maxhp*(d.rate||.5)));
    } else {
      if(t.hp<=0){ await bMsg(`${t.name} 已倒下，無法服用。`,600); return; }
      if(d.hp) t.hp=Math.min(t.maxhp,t.hp+d.hp);
      if(d.mp) t.mp=Math.min(t.maxmp,t.mp+d.mp);
      if(d.type==='both'&&!d.hp){ t.hp=t.maxhp; t.mp=t.maxmp; }
    }
    remItem(c.item); sfx('heal');
    await bMsg(`${f.name} 對 ${t.name} 使用了 ${d.name}。`,750);
    return;
  }
}
async function doEnemyTurn(e){
  if(e.hp<=0) return;
  const alive=BT.fighters.filter(f=>f.hp>0);
  if(!alive.length) return;
  let sk=null;
  for(const s of (e.edef.skills||[])) if(Math.random()<(s.rate||0)){ sk=s; break; }
  e.bump=16;
  if(sk){
    await bMsg(`${e.name} 使出「${sk.name}」！`,700);
    const ts=sk.target==='all'?alive:[alive[(Math.random()*alive.length)|0]];
    await showFx(sk.fx||'fire',[{x:320,y:340}]);
    for(const t of ts){
      const r=sk.kind==='phys'?physDmg(e,t,sk.power||0,sk.coef||1):magDmg(e,t,sk.power||0,sk.coef||1);
      const dmg=G.god?0:r.dmg;
      t.hp=Math.max(0,t.hp-dmg);
      { const [px,py]=bRowXY(BT.fighters.indexOf(t)); bPop(px,py,G.god?'無傷':dmg,G.god?'#c0c0e0':'#f08080'); }
      { const [fx2,fy2]=bRowFx(BT.fighters.indexOf(t)); bSpawn(8,fx2,fy2,{sp:2,g:.05,life:20,col:G.god?['#c0c0ff']:['#ff9090','#fff']}); }
      G.shake=10;
    }
    for(let i=0;i<14;i++) await nextFrame();
    for(const t of ts) if(t.hp<=0) await bMsg(`${t.name} 倒下了！`,700);
  } else {
    const t=alive[(Math.random()*alive.length)|0];
    await bMsg(`${e.name} 撲了上來！`,520);
    const r2=physDmg(e,t);
    const dmg=G.god?0:r2.dmg, crit=r2.crit;
    sfx(crit?'crit':'hit'); G.shake=10;
    t.hp=Math.max(0,t.hp-dmg);
    { const [px,py]=bRowXY(BT.fighters.indexOf(t)); bPop(px,py,G.god?'無傷':dmg,G.god?'#c0c0e0':(crit?'#f0d030':'#f08080')); }
    { const [fx2,fy2]=bRowFx(BT.fighters.indexOf(t)); bSpawn(8,fx2,fy2,{sp:2,g:.05,life:20,col:G.god?['#c0c0ff']:['#ff9090','#fff']}); }
    for(let i=0;i<14;i++) await nextFrame();
    if(t.hp<=0) await bMsg(`${t.name} 倒下了！`,700);
  }
}

function battleKey(k){
  if(!BT) return;
  if(G.autoBattle){
    if(k==='cancel'){ G.autoBattle=false; sfx('cancel'); toast('自動模式：關'); return; }
    if(k==='ok'&&BT.msgResolve){ BT.msgResolve(); return; }   // 仍可按確認加速訊息
    return;
  }
  if(BT.msgResolve&&k==='ok'){ BT.msgResolve(); return; }
  const u=BT.ui; if(!u) return;
  if(u.type==='list'){
    u.sel=u.sel||0;
    if(k==='up'){ u.sel=(u.sel+u.items.length-1)%u.items.length; sfx('cur'); }
    else if(k==='down'){ u.sel=(u.sel+1)%u.items.length; sfx('cur'); }
    else if(k==='ok'){ if(u.items[u.sel].disabled){ sfx('cancel'); return; } sfx('ok'); u.resolve(u.sel); }
    else if(k==='cancel'){ u.resolve('cancel'); }
  } else if(u.type==='etarget'){
    const idxs=BT.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0);
    let p=idxs.indexOf(u.sel); if(p<0)p=0;
    if(k==='left'||k==='up'){ p=(p+idxs.length-1)%idxs.length; u.sel=idxs[p]; sfx('cur'); }
    else if(k==='right'||k==='down'){ p=(p+1)%idxs.length; u.sel=idxs[p]; sfx('cur'); }
    else if(k==='ok'){ sfx('ok'); u.resolve(u.sel); }
    else if(k==='cancel'){ u.resolve('cancel'); }
  } else if(u.type==='atarget'){
    u.sel=u.sel||0;
    if(k==='up'||k==='left'){ u.sel=(u.sel+BT.fighters.length-1)%BT.fighters.length; sfx('cur'); }
    else if(k==='down'||k==='right'){ u.sel=(u.sel+1)%BT.fighters.length; sfx('cur'); }
    else if(k==='ok'){ sfx('ok'); u.resolve(u.sel); }
    else if(k==='cancel'){ u.resolve('cancel'); }
  }
}
function updateBattle(){
  if(!BT) return;
  if(BT.msgTimer>0){ BT.msgTimer--; if(BT.msgTimer===0&&BT.msgResolve) BT.msgResolve(); }
  BT.enemies.forEach(e=>{ if(e.flash>0)e.flash--; if(e.bump>0)e.bump--; });
  BT.pops.forEach(p=>{ p.life--; p.y+=p.vy; p.vy=Math.min(2.2,p.vy+0.24); });
  BT.pops=BT.pops.filter(p=>p.life>0);
  if(BT.slash&&BT.slash.t>0) BT.slash.t--;
  BT.parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.life--; });
  BT.parts=BT.parts.filter(p=>p.life>0);
  BT.rings.forEach(r=>r.t++);
  BT.rings=BT.rings.filter(r=>r.t<r.tot);
  if(BT.fx) BT.fx.t--;
}
function drawCmdIcon(x,y,idx,dis){
  const a=dis?.35:1;
  ctx.save(); ctx.globalAlpha=a;
  if(idx===0){          // 攻擊：劍
    ctx.fillStyle='#cdd6e8'; ctx.fillRect(x+7,y,2,8);
    ctx.fillStyle='#f0f4ff'; ctx.fillRect(x+7,y,1,8);
    ctx.fillStyle='#caa242'; ctx.fillRect(x+5,y+8,6,2); ctx.fillRect(x+7,y+10,2,3);
  } else if(idx===1){   // 仙術：太極
    ctx.fillStyle='#e8e8e8'; ctx.beginPath(); ctx.arc(x+8,y+6,6,0,6.2832); ctx.fill();
    ctx.fillStyle='#303040'; ctx.beginPath(); ctx.arc(x+8,y+6,6,-1.5708,1.5708); ctx.fill();
    ctx.fillStyle='#e8e8e8'; ctx.beginPath(); ctx.arc(x+8,y+3,3,0,6.2832); ctx.fill();
    ctx.fillStyle='#303040'; ctx.beginPath(); ctx.arc(x+8,y+9,3,0,6.2832); ctx.fill();
    ctx.fillStyle='#303040'; ctx.fillRect(x+7,y+2,2,2); ctx.fillStyle='#e8e8e8'; ctx.fillRect(x+7,y+8,2,2);
  } else if(idx===2){   // 物品：葫蘆
    ctx.fillStyle='#d88a3a'; ctx.beginPath(); ctx.arc(x+8,y+4,3,0,6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(x+8,y+9,4.4,0,6.2832); ctx.fill();
    ctx.fillStyle='#8a5a2a'; ctx.fillRect(x+7,y,2,2);
    ctx.fillStyle='#f0b060'; ctx.fillRect(x+6,y+7,2,3);
  } else if(idx===3){   // 防禦：盾
    ctx.fillStyle='#8d99a6'; ctx.fillRect(x+3,y+1,10,7);
    ctx.beginPath(); ctx.moveTo(x+3,y+8); ctx.lineTo(x+8,y+13); ctx.lineTo(x+13,y+8); ctx.fill();
    ctx.fillStyle='#caa242'; ctx.fillRect(x+7,y+3,2,6);
  } else if(idx===4){   // 逃跑：足印
    ctx.fillStyle='#c8b89a';
    ctx.fillRect(x+3,y+2,4,6); ctx.fillRect(x+3,y+9,4,2);
    ctx.fillRect(x+9,y+5,4,6); ctx.fillRect(x+9,y+12,4,1);
  } else {              // 自動：循環箭頭
    ctx.strokeStyle='#7fd0a0'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(x+8,y+7,5,0.6,5.5); ctx.stroke();
    ctx.fillStyle='#7fd0a0'; ctx.beginPath();
    ctx.moveTo(x+12,y+2); ctx.lineTo(x+14,y+6); ctx.lineTo(x+10,y+5); ctx.fill();
  }
  ctx.restore();
}
function drawBattle(){
  if(!BT){ ctx.fillStyle='#000'; ctx.fillRect(0,0,640,400); return; }
  const t=performance.now()-BT.t0;
  ctx.save();
  if(G.shake>0) ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
  drawBattleBG(ctx,BT.bg,t);
  // 敵人
  const dropY=BT.intro>=0?-(1-BT.intro/22)*90:0;
  BT.enemies.forEach((e,i)=>{
    if(e.hp<=0&&!(e.dying>0)) return;
    ctx.save();
    if(e.dying>0){
      const dp=1-e.dying/e.dieTot, gy=e.y+46;
      if(dp<.26){ if((e.dying>>1)&1) ctx.filter='brightness(2.6) saturate(.3)'; }
      else {
        ctx.globalAlpha=Math.max(0,1-(dp-.26)/.62);
        ctx.translate(e.x,gy); ctx.scale(1+dp*.55, Math.max(.04,1-dp*1.04)); ctx.translate(-e.x,-gy);
      }
    }
    if(e.flash>0&&(e.flash>>1)&1) ctx.globalAlpha=.35;
    const by=e.bump>0?Math.sin(e.bump/16*Math.PI)*10:0;
    (ENEMY_DRAW[e.edef.sprite]||ENEMY_DRAW.wolf)(ctx,e.x,e.y+by+dropY,t,e);
    ctx.filter='none';
    ctx.restore();
    if(e.hp>0){
      txt(e.name,e.x,e.y+58,'#c8c8a0',12,'center');
      const hpc=e.hp<=e.maxhp*.25?'#f08080':e.hp<=e.maxhp*.5?'#f0d060':'#d8e8d0';
      txt(`${e.hp}/${e.maxhp}`,e.x,e.y+73,hpc,12,'center',true);
      if(e.edef.boss){ ctx.fillStyle='#400'; ctx.fillRect(e.x-40,e.y+90,80,5); ctx.fillStyle='#c03040'; ctx.fillRect(e.x-40,e.y+90,80*e.hp/e.maxhp,5); }
    }
    if(BT.ui&&BT.ui.type==='etarget'&&BT.ui.sel===i&&(G.animT>>3)&1) txt('▼',e.x,e.y-92,'#f0d060',20,'center',true);
  });
  // 揮劍光痕
  if(BT.slash&&BT.slash.t>0){
    const sl=BT.slash, pr=1-sl.t/14;
    ctx.save(); ctx.globalAlpha=Math.min(1,(1-pr)*1.6); ctx.lineWidth=3;
    for(let i=0;i<3;i++){
      const a=-0.75+i*0.55, L=96*Math.min(1,pr*1.8);
      ctx.strokeStyle=i===1?'#ffffff':'#bfe8ff';
      ctx.beginPath();
      ctx.moveTo(sl.x-Math.cos(a)*L/2-(1-pr)*8, sl.y-34-Math.sin(a)*L/2);
      ctx.lineTo(sl.x+Math.cos(a)*L/2, sl.y-34+Math.sin(a)*L/2);
      ctx.stroke();
    }
    ctx.restore();
  }
  // 法術特效
  if(BT.fx&&BT.fx.t>0){
    drawSpellFx(ctx,BT.fx.kind,BT.fx.targets,1-BT.fx.t/BT.fx.tot);
  }
  // 衝擊環
  for(const r of BT.rings){
    ctx.strokeStyle=`rgba(255,240,190,${1-r.t/r.tot})`;
    ctx.lineWidth=3.5-r.t/r.tot*2.5;
    ctx.beginPath(); ctx.arc(r.x,r.y,4+r.t*4.6,0,6.2832); ctx.stroke();
  }
  // 粒子
  for(const p of BT.parts){
    ctx.globalAlpha=Math.min(1,p.life/p.tot*1.7);
    ctx.fillStyle=p.col; ctx.fillRect(p.x,p.y,p.size,p.size);
  }
  ctx.globalAlpha=1;
  // 傷害數字
  BT.pops.forEach(p=>{
    txt(p.t,p.x+1,p.y+1,'#100a08',p.size,'center',true);
    txt(p.t,p.x,p.y,p.col,p.size,'center',true);
  });
  // 訊息列
  winBox(8,8,624,42);
  txt(BT.msg||'',24,20,'#f0ead0',15);
  if(BT.msgResolve&&(G.animT>>4)&1) txt('▼',612,22,'#f0d060',13);
  if(G.autoBattle){
    ctx.fillStyle='rgba(20,60,40,.85)'; ctx.fillRect(520,12,104,20);
    ctx.strokeStyle='#7fd0a0'; ctx.lineWidth=1; ctx.strokeRect(520.5,12.5,103,19);
    txt('▶ 自動戰鬥',572,16,'#9cf0c0',12,'center',true);
  }
  // 我方面板（仙劍式臉譜，四人自適應）
  const _cw=bChipW(), _n4=BT.fighters.length>=4;
  BT.fighters.forEach((f,i)=>{
    const bx=bChipX(i), by=300, cw=_cw;
    const active=BT.active===f;
    const targeting=BT.ui&&BT.ui.type==='atarget'&&BT.ui.sel===i;
    const gr2=ctx.createLinearGradient(bx,by,bx,by+92);
    gr2.addColorStop(0,'rgba(48,34,18,.94)'); gr2.addColorStop(1,'rgba(26,18,10,.94)');
    ctx.fillStyle=gr2; ctx.fillRect(bx,by,cw,92);
    ctx.strokeStyle=active?'#f0d060':'#8a6a3a'; ctx.lineWidth=2; ctx.strokeRect(bx+1,by+1,cw-2,90);
    ctx.strokeStyle='#c8a878'; ctx.lineWidth=1; ctx.strokeRect(bx+4.5,by+4.5,cw-9,83);
    const ps=_n4?44:57;
    ctx.save();
    if(f.hp<=0) ctx.filter='grayscale(1) brightness(.55)';
    drawFace(ctx,bx+7,by+8,f.sprite,ps);
    ctx.restore(); ctx.filter='none';
    ctx.strokeStyle='#5a4626'; ctx.strokeRect(bx+6.5,by+7.5,ps+1,ps+1);
    txt(f.name,bx+8,by+(_n4?56:64),f.hp>0?'#e8dcc0':'#a05050',_n4?11:13,'left',true);
    const nx=bx+ps+12, nw=cw-ps-20;
    const hpCol=f.hp<=0?'#888':f.hp<=f.maxhp*.25?'#f06060':'#fff8e8';
    txt(String(f.hp),nx,by+9,hpCol,_n4?16:20,'left',true);
    txt('/'+f.maxhp,bx+cw-6,by+15,'#b8a888',_n4?10:12,'right');
    drawBar(nx,by+33,nw,4,f.hp/f.maxhp,'hp');
    txt(String(f.mp),nx,by+42,'#7fa8ff',_n4?14:17,'left',true);
    txt('/'+f.maxmp,bx+cw-6,by+47,'#8898b8',_n4?10:12,'right');
    drawBar(nx,by+64,nw,4,f.maxmp?f.mp/f.maxmp:0,'mp');
    if(active&&(G.animT>>3)&1) txt('●',bx+cw-14,by+70,'#f0d060',11);
    if(targeting&&(G.animT>>3)&1) txt('▼',bx+cw/2,by-20,'#f0d060',18,'center',true);
  });
  // 指令視窗（含八卦風小圖示）
  if(BT.ui&&BT.ui.type==='list'){
    const u=BT.ui;
    if(u.compact){
      const ch2=u.items.length*16+14;
      winBox(u.x,u.y,u.w,ch2);
      u.items.forEach((it,i)=>{
        const yy=u.y+9+i*16;
        if(i===(u.sel||0)){ ctx.fillStyle='rgba(200,160,64,.25)'; ctx.fillRect(u.x+6,yy-1,u.w-12,15); }
        drawCmdIcon(u.x+12,yy+1,i,it.disabled);
        txt(it.label,u.x+30,yy,it.disabled?'#777':(i===(u.sel||0)?'#f0d060':'#f0ead0'),13);
      });
    } else {
      drawListWin(u.x,u.y,u.w,u.items,u.sel||0,u.title);
    }
  }
  if(BT.intro>=0){
    if(BT.intro<3){ ctx.globalAlpha=1-BT.intro/3; ctx.fillStyle='#fff'; ctx.fillRect(0,0,640,400); ctx.globalAlpha=1; }
    const r=(BT.intro/22)*470;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,640,400);
    const _br=Math.max(0,r); ctx.moveTo(320+_br,200);
    ctx.arc(320,200,_br,0,6.2832,true);
    ctx.fillStyle='#000'; ctx.fill('evenodd'); ctx.restore();
  }
  ctx.restore();
}
