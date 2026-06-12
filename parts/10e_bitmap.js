/* ============ 點陣圖繪製層：以素材圖覆寫角色繪製 ============
   行走圖 sheet：64x80，列 0=待機、列 1~4=走路四幀；欄 0~3=下/上/左/右
   臉譜 face：38x38。素材未載入完成時退回程序繪製。 */
const BITMAP_IMGS = {};
(function(){
  for(const k in BITMAP_ASSETS){
    const s=new Image(); s.src=BITMAP_ASSETS[k].sheet;
    const f=new Image(); f.src=BITMAP_ASSETS[k].face;
    BITMAP_IMGS[k]={sheet:s, face:f};
  }
})();
const _DIRCOL={down:0, up:1, left:2, right:3};
function _bmReady(img){ return img && img.complete && img.naturalWidth>0; }

const _drawPersonProc = drawPerson;
drawPerson = function(g,x,y,dir,frame,key){
  const bm=BITMAP_IMGS[key];
  if(!bm||!_bmReady(bm.sheet)){ _drawPersonProc(g,x,y,dir,frame,key); return; }
  const col=_DIRCOL[dir]!==undefined?_DIRCOL[dir]:0;
  const row=(frame%4===0)?0:(frame%4)+1;       // 0=待機；1~3 → 走路列 2~4
  g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(x+7,y+26,18,5);
  const prev=g.imageSmoothingEnabled; g.imageSmoothingEnabled=false;
  g.drawImage(bm.sheet, col*16, row*16, 16, 16, x, y-6, 32, 32);
  g.imageSmoothingEnabled=prev;
};

/* 臉譜：size 建議用 38 的整數倍（38/76/114）保持銳利 */
function drawFace(g,x,y,key,size){
  const bm=BITMAP_IMGS[key];
  if(!bm||!_bmReady(bm.face)){
    const s=(size||80)/80;
    g.save(); g.translate(x,y); g.scale(s,s); drawPortrait(g,0,0,key); g.restore();
    return;
  }
  const prev=g.imageSmoothingEnabled; g.imageSmoothingEnabled=false;
  g.drawImage(bm.face, 0,0,38,38, x,y, size||38, size||38);
  g.imageSmoothingEnabled=prev;
}

/* ===== 怪物點陣圖（戰鬥用，欄0=正面、列=動畫幀） ===== */
const MONSTER_IMGS={};
(function(){
  if(typeof MONSTER_ASSETS==='undefined') return;
  for(const k in MONSTER_ASSETS){ const i=new Image(); i.src=MONSTER_ASSETS[k]; MONSTER_IMGS[k]=i; }
  for(const k in MONSTER_ASSETS){
    ENEMY_DRAW[k]=(function(key){
      return function(g,cx,cy,t,e){
        const img=MONSTER_IMGS[key];
        if(!img||!_bmReady(img)){ g.fillStyle='#6a6a72'; g.fillRect(cx-24,cy-24,48,48); return; }
        const boss=e&&e.edef&&e.edef.boss;
        const s=16*(boss?6.5:4.5);
        const fr=Math.floor(t/240)%4;
        const bob=Math.sin(t/280)*3;
        g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(cx-s*.3, cy+s*.34, s*.6, 7);
        const prev=g.imageSmoothingEnabled; g.imageSmoothingEnabled=false;
        g.drawImage(img, 0, fr*16, 16, 16, cx-s/2, cy-s/2-8+bob, s, s);
        g.imageSmoothingEnabled=prev;
      };
    })(k);
  }
  // 人形新敵
  ENEMY_DRAW.feizei=function(g,cx,cy,t){ g.save(); g.translate(cx-45,cy-66+Math.sin(t/240)*3); g.scale(2.8,2.8); drawPerson(g,0,12,'down',((t/200)|0)%4,'feizei'); g.restore(); };
  ENEMY_DRAW.duniang=function(g,cx,cy,t){ g.save(); g.translate(cx-51,cy-76+Math.sin(t/300)*3); g.scale(3.2,3.2); drawPerson(g,0,12,'down',0,'duniang'); g.restore();
    const fl=(t/180|0)%3===0; if(fl){ g.fillStyle='#b06cf8'; g.fillRect(cx-58,cy-20,5,5); g.fillRect(cx+52,cy-34,5,5); } };
  ENEMY_DRAW.baiyue2=function(g,cx,cy,t){
    const pul=Math.sin(t/200)*.5+.5;
    g.fillStyle=`rgba(140,60,220,${.10+pul*.12})`;
    g.beginPath(); g.arc(cx,cy-30,86+pul*10,0,6.2832); g.fill();
    g.save(); g.translate(cx-67,cy-100+Math.sin(t/320)*4); g.scale(4.2,4.2); drawPerson(g,0,12,'down',0,'baiyue'); g.restore();
    g.fillStyle='#caa242';
    for(let i=0;i<5;i++){ const a=t/600+i*1.2566; g.fillRect(cx+Math.cos(a)*78-3, cy-30+Math.sin(a)*78-3, 6,6); }
  };
})();
