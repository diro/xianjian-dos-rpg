/* ============ 人物精靈 / 對話頭像 / 寶箱（美術升級版） ============
   drawPerson(g,x,y,dir,frame,key)：24x32 錨在 (x+4,y-8)，frame 0..3 四幀走路
   drawPortrait(g,x,y,key)：80x80 半身頭像
   兩段繪製：先畫膨脹 1px 的深色輪廓，再畫本體，輪廓自然只留在外緣 */
const _OL='#16121a';
const SPRITE_PAL = {
  xiaoyao:   {hair:'#1f2030',skin:'#f4cda3',top:'#3f64d0',top2:'#2a4694',bot:'#e9e2d2',band:'#ece6d6'},
  linger:    {hair:'#23223a',skin:'#f9e0c8',top:'#f0f5fb',top2:'#a9c9ea',bot:'#cfe2f3',band:'#7fb4e4',longhair:1,dress:1},
  yueru:     {hair:'#2a1822',skin:'#f4cda3',top:'#dd3a52',top2:'#a02340',bot:'#f0cf5e',band:'#f0cf5e',pony:1},
  aunt:      {hair:'#6a6f7a',skin:'#ecc79c',top:'#85725f',top2:'#615243',bot:'#4c4239',bun:1,dress:1},
  jiujian:   {hair:'#e3e3e6',skin:'#eabd92',top:'#8d5cc0',top2:'#67429f',bot:'#5c4c6e',beard:1,dress:1},
  grandma:   {hair:'#d2d2d4',skin:'#e5b68d',top:'#3c6e5d',top2:'#2c5446',bot:'#26413a',bun:1,dress:1},
  lintiannan:{hair:'#3a3a40',skin:'#e5b68d',top:'#c0902c',top2:'#97701f',bot:'#6e5418',topknot:1,dress:1},
  innkeep:   {hair:'#43403c',skin:'#ecc79c',top:'#8f6f4e',top2:'#6e543b',bot:'#4c3d2c'},
  shop:      {hair:'#403e3a',skin:'#ecc79c',top:'#4e7f5f',top2:'#3a634a',bot:'#3c4c3c'},
  guard:     {hair:'#2c2c34',skin:'#e5b68d',top:'#7d858d',top2:'#5d656d',bot:'#9d2c3c',helm:1},
  vill1:     {hair:'#3e2e1e',skin:'#ecc79c',top:'#8f7f5e',top2:'#6f6147',bot:'#5e4e3e'},
  vill2:     {hair:'#2e2e3e',skin:'#ecc79c',top:'#5e6f8f',top2:'#46536f',bot:'#3e485a'},
  vill3:     {hair:'#4e3e2e',skin:'#ecc79c',top:'#7f8f4e',top2:'#62703a',bot:'#4e583e'},
  kid:       {hair:'#2e1e0e',skin:'#f7d8b0',top:'#ec9c3c',top2:'#c47e2c',bot:'#5e6f8f',small:1,buns:1},
  maid:      {hair:'#2a1822',skin:'#f7d8b0',top:'#f2bccb',top2:'#d495a8',bot:'#ecdce4',dress:1,buns:1},
  bandit:    {hair:'#15151f',skin:'#dcb494',top:'#303048',top2:'#202032',bot:'#303048',band:'#8c3cf4',dress:1,hood:1},
  baiyue:    {hair:'#ecedf6',skin:'#ecd6c6',top:'#5e3e90',top2:'#462c70',bot:'#3c2658',band:'#caa242',longhair:1,dress:1},
  anu:       {hair:'#2e1a10',skin:'#f2c79b',top:'#c23a50',top2:'#9a2c40',bot:'#3a4a3a',band:'#f0cf5e',small:1,buns:1},
  feizei:    {hair:'#3a1820',skin:'#f2c79b',top:'#b03048',top2:'#82203a',bot:'#2a2a3a',band:'#caa242',pony:1},
  duniang:   {hair:'#1e0f24',skin:'#e8d0e8',top:'#7a2ca0',top2:'#561c78',bot:'#3a2444',longhair:1,dress:1},
};

function drawPerson(g,x,y,dir,frame,key){
  const p=SPRITE_PAL[key]||SPRITE_PAL.vill1;
  const u=2, ox=x+4, oy=y-8;
  const P=[]; const A=(gx,gy,w,h,c)=>P.push([gx,gy,w,h,c]);
  const sh=p.small?3:0;              // 小孩矮一截
  const step=frame===1?1:frame===3?-1:0;   // 走路相位 -1/0/1

  /* --- 腿 / 裙 --- */
  if(p.dress){
    A(3,10+sh,6,4-sh,p.bot);                       // 裙身
    A(2,13,8,1,p.bot);                             // 裙襬
    if(step!==0) A(step>0?2:8,12,1,2,p.bot);       // 裙襬擺動
    A(4,14,1,2,'#2a2025'); A(7,14,1,2,'#2a2025');  // 足
  } else if(dir==='left'||dir==='right'){
    const f=dir==='left'?step:-step;
    A(4,11,2,4+(f>0?1:0),p.bot); A(6,11,2,4+(f<0?1:0),p.bot);
    A(4,15+(f>0?0:-1)+ (f>0?0:1),0,0,p.bot);       // 佔位（無作用，保持結構單純）
    A(4,14+(f>0?1:0),2,1,'#2a2025'); A(6,14+(f<0?1:0),2,1,'#2a2025');
  } else {
    A(3,11,2,step>0?3:4,p.bot); A(7,11,2,step<0?3:4,p.bot);
    A(3,step>0?14:15,2,1,'#2a2025'); A(7,step<0?14:15,2,1,'#2a2025');
  }

  /* --- 軀幹 --- */
  A(3,6+sh,6,4-sh,p.top);
  A(3,9,6,1,p.top2);                               // 衣襬陰影
  A(3,10,6,1,p.dress?p.top2:'#3a2e22');            // 腰帶
  A(5,6+sh,2,1,p.top2);                            // 領口

  /* --- 手臂（隨步伐前後擺） --- */
  if(dir==='left'){
    A(5,7+sh-step,2,4,p.top2); A(5,11-step,1,1,p.skin);
  } else if(dir==='right'){
    A(5,7+sh+step,2,4,p.top2); A(6,11+step,1,1,p.skin);
  } else {
    A(2,7+sh+step,1,4,p.top2); A(9,7+sh-step,1,4,p.top2);
    A(2,11+step,1,1,p.skin);   A(9,11-step,1,1,p.skin);
  }

  /* --- 頭 --- */
  if(p.helm){
    A(3,0+sh,6,3,'#8d99a6'); A(2,2+sh,8,2,'#6d7986');
    A(5,-1+sh,2,1,'#c03040');                       // 紅纓
  } else {
    A(3,0+sh,6,3,p.hair); A(2,1+sh,8,2,p.hair);
  }
  if(dir==='up'){
    A(3,3+sh,6,3,p.hair);
    if(p.longhair) A(3,4+sh,6,7,p.hair);            // 背後長髮
    if(p.pony){ A(7,-1+sh,3,2,p.hair); A(8,1+sh,2,7,p.hair); }
  } else {
    A(3,3+sh,6,3,p.skin);
    A(2,2+sh,1,3,p.hair); A(9,2+sh,1,3,p.hair);     // 鬢角
    if(dir==='down'){ A(4,4+sh,1,1,'#1c1418'); A(7,4+sh,1,1,'#1c1418'); }
    else if(dir==='left'){ A(4,4+sh,1,1,'#1c1418'); A(7,3+sh,2,3,p.hair); }
    else { A(7,4+sh,1,1,'#1c1418'); A(3,3+sh,2,3,p.hair); }
    if(p.longhair){ A(1,3+sh,1,6,p.hair); A(10,3+sh,1,6,p.hair); }
    if(p.beard){ A(4,5+sh,4,2,p.hair); }
    if(p.pony){ A(7,-1+sh,3,2,p.hair); A(9,1+sh,1,6,p.hair); A(8,0+sh,1,1,p.band||'#caa242'); }
  }
  if(p.bun) A(4,-1+sh,4,2,p.hair);
  if(p.topknot){ A(5,-2+sh,2,2,p.hair); A(7,-1+sh,2,1,'#caa242'); }
  if(p.buns){ A(1,0+sh,2,2,p.hair); A(9,0+sh,2,2,p.hair); }
  if(p.hood){ A(2,0+sh,8,5,p.top2); A(3,3+sh,6,2,'#0e0e16'); A(4,4+sh,1,1,p.band); A(7,4+sh,1,1,p.band); }
  if(p.band&&!p.hood&&!p.helm) A(2,1+sh,8,1,p.band);

  /* --- 繪製：陰影 → 輪廓 → 本體 --- */
  g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(x+7,y+27,18,4); g.fillRect(x+9,y+26,14,6);
  g.fillStyle=_OL;
  for(const r of P){ if(r[2]>0&&r[3]>0) g.fillRect(ox+r[0]*u-1, oy+r[1]*u-1, r[2]*u+2, r[3]*u+2); }
  for(const r of P){ if(r[2]>0&&r[3]>0){ g.fillStyle=r[4]; g.fillRect(ox+r[0]*u, oy+r[1]*u, r[2]*u, r[3]*u); } }
}

function drawChest(g,x,y,open){
  const u=2; const P=[]; const A=(gx,gy,w,h,c)=>P.push([gx,gy,w,h,c]);
  if(open){
    A(2,2,12,2,'#6a4422'); A(2,4,12,1,'#8a5a2a');           // 掀開的蓋
    A(2,7,12,7,'#8a5a2a'); A(3,8,10,4,'#1c1208');           // 箱身+內部
    A(5,8,6,2,'#f4d36a'); A(6,7,4,1,'#fbe9a8');             // 內部金光
  } else {
    A(2,4,12,3,'#a87038'); A(2,6,12,1,'#c08a48');           // 蓋
    A(2,7,12,7,'#8a5a2a'); A(2,11,12,1,'#6a4422');
    A(7,7,2,4,'#e8c040'); A(7,9,2,2,'#a8861c');             // 鎖扣
  }
  A(2,7,2,2,'#caa242'); A(12,7,2,2,'#caa242');               // 金屬包角
  A(2,12,2,2,'#caa242'); A(12,12,2,2,'#caa242');
  g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(x+5,y+26,22,5);
  g.fillStyle=_OL;
  for(const r of P) g.fillRect(x+r[0]*u-1, y+r[1]*u-1, r[2]*u+2, r[3]*u+2);
  for(const r of P){ g.fillStyle=r[4]; g.fillRect(x+r[0]*u, y+r[1]*u, r[2]*u, r[3]*u); }
}

/* ============ 80x80 對話頭像（40x40 格 × 2px） ============ */
const PORTRAIT_DEF={
  xiaoyao:   {style:'band',  eye:'bright', mouth:'grin',  blush:0},
  linger:    {style:'longf', eye:'gentle', mouth:'calm',  blush:1},
  yueru:     {style:'pony',  eye:'fierce', mouth:'smirk', blush:1},
  jiujian:   {style:'beard', eye:'happy',  mouth:'hidden',blush:2},
  grandma:   {style:'bun',   eye:'old',    mouth:'stern', blush:0},
  aunt:      {style:'scarf', eye:'gentle', mouth:'calm',  blush:0},
  lintiannan:{style:'topknot',eye:'stern', mouth:'stache',blush:0},
  baiyue:    {style:'whitel',eye:'cold',   mouth:'thin',  blush:0},
  innkeep:   {style:'bald',  eye:'happy',  mouth:'grin',  blush:0},
  shop:      {style:'cap',   eye:'happy',  mouth:'smile', blush:0},
  guard:     {style:'helm',  eye:'stern',  mouth:'thin',  blush:0},
  maid:      {style:'buns',  eye:'gentle', mouth:'smile', blush:1},
  kid:       {style:'buns',  eye:'big',    mouth:'grin',  blush:1, kid:1},
  vill1:     {style:'plain', eye:'bright', mouth:'smile', blush:0},
  vill2:     {style:'plain', eye:'bright', mouth:'calm',  blush:0},
  vill3:     {style:'plain', eye:'happy',  mouth:'smile', blush:0},
  bandit:    {style:'hood',  eye:'glow',   mouth:'hidden',blush:0},
};
function _shade(hex,f){ // 簡單變暗
  const n=parseInt(hex.slice(1),16);
  const r=Math.max(0,((n>>16)&255)*f|0), g2=Math.max(0,((n>>8)&255)*f|0), b=Math.max(0,(n&255)*f|0);
  return `rgb(${r},${g2},${b})`;
}
function drawPortrait(g,x,y,key){
  const sp=SPRITE_PAL[key]||SPRITE_PAL.vill1;
  const d=PORTRAIT_DEF[key]||PORTRAIT_DEF.vill1;
  const u=2; const P=[]; const A=(gx,gy,w,h,c)=>P.push([gx,gy,w,h,c]);
  const skin=sp.skin, skinD=_shade(skin,.82), hair=sp.hair, hairL=_shade(hair,1.35)||hair;
  const k=d.kid?2:0;   // 小孩臉小一點、位置低一點

  /* --- 肩与衣領 --- */
  A(7,33,26,7,sp.top); A(9,31,22,2,sp.top);
  A(16,33,8,3,sp.top2); A(18,36,4,2,sp.top2);          // V 領
  A(7,33,3,7,_shade(sp.top,.8)); A(30,33,3,7,_shade(sp.top,.8));
  /* --- 頸 --- */
  A(17,27+k,6,5,skinD);
  /* --- 臉（圓角矩形） --- */
  A(13,8+k,14,1,skin); A(12,9+k,16,2,skin);
  A(11,11+k,18,13,skin);
  A(12,24+k,16,2,skin); A(13,26+k,14,1,skin); A(15,27+k,10,1,skin);
  A(10,15+k,2,6,skin); A(28,15+k,2,6,skin);            // 耳
  A(26,11+k,2,13,skinD);                               // 右側陰影
  A(12,10+k,16,1,skinD);                               // 瀏海下陰影
  /* --- 五官 --- */
  const ey=17+k;
  const eyes={
    bright:()=>{ A(14,ey,4,3,'#fff'); A(22,ey,4,3,'#fff'); A(16,ey,2,3,'#241a20'); A(24,ey,2,3,'#241a20'); A(16,ey,1,1,'#fff'); A(24,ey,1,1,'#fff'); },
    gentle:()=>{ A(14,ey,4,1,'#241a20'); A(14,ey+1,4,2,'#fff'); A(22,ey,4,1,'#241a20'); A(22,ey+1,4,2,'#fff'); A(16,ey+1,2,2,'#241a20'); A(24,ey+1,2,2,'#241a20'); },
    fierce:()=>{ A(14,ey,4,3,'#fff'); A(22,ey,4,3,'#fff'); A(16,ey,2,3,'#241a20'); A(24,ey,2,3,'#241a20'); A(13,ey-1,5,1,hair); A(22,ey-1,5,1,hair); },
    cold:()=>{ A(14,ey+1,4,2,'#e8e8f0'); A(22,ey+1,4,2,'#e8e8f0'); A(16,ey+1,2,2,'#3a2a55'); A(24,ey+1,2,2,'#3a2a55'); A(14,ey,4,1,'#241a20'); A(22,ey,4,1,'#241a20'); },
    happy:()=>{ A(14,ey+1,4,1,'#241a20'); A(13,ey,1,1,'#241a20'); A(18,ey,1,1,'#241a20'); A(22,ey+1,4,1,'#241a20'); A(21,ey,1,1,'#241a20'); A(26,ey,1,1,'#241a20'); },
    old:()=>{ A(14,ey+1,4,1,'#241a20'); A(22,ey+1,4,1,'#241a20'); A(12,ey+3,2,1,skinD); A(26,ey+3,2,1,skinD); A(13,ey-1,5,1,_shade(hair,.9)); A(22,ey-1,5,1,_shade(hair,.9)); },
    stern:()=>{ A(14,ey,4,2,'#fff'); A(22,ey,4,2,'#fff'); A(16,ey,2,2,'#241a20'); A(24,ey,2,2,'#241a20'); A(13,ey-2,5,1,hair); A(22,ey-2,5,1,hair); },
    big:()=>{ A(14,ey-1,4,4,'#fff'); A(22,ey-1,4,4,'#fff'); A(15,ey,3,3,'#3a2415'); A(23,ey,3,3,'#3a2415'); A(15,ey,1,1,'#fff'); A(23,ey,1,1,'#fff'); },
    glow:()=>{ A(14,ey,4,2,'#b06cf8'); A(22,ey,4,2,'#b06cf8'); A(15,ey,1,1,'#e6d2ff'); A(23,ey,1,1,'#e6d2ff'); },
  };
  (eyes[d.eye]||eyes.bright)();
  if(d.eye!=='fierce'&&d.eye!=='stern'&&d.eye!=='old'){ A(13,14+k,5,1,hair); A(22,14+k,5,1,hair); }  // 眉
  A(19,21+k,2,2,skinD);                                 // 鼻
  const my=24+k;
  const mouths={
    smile:()=>{ A(17,my+1,6,1,'#8a4040'); A(16,my,1,1,'#8a4040'); A(23,my,1,1,'#8a4040'); },
    grin:()=>{ A(16,my,8,1,'#5a2828'); A(17,my+1,6,1,'#fff'); A(17,my+2,6,1,'#8a4040'); },
    calm:()=>{ A(17,my+1,5,1,'#9a5050'); },
    smirk:()=>{ A(17,my+1,5,1,'#8a4040'); A(22,my,1,1,'#8a4040'); },
    thin:()=>{ A(17,my+1,6,1,'#7a4444'); },
    stern:()=>{ A(16,my+1,8,1,'#6a3838'); A(15,my,1,1,skinD); A(24,my,1,1,skinD); },
    stache:()=>{ A(14,my-1,5,1,'#2c2c30'); A(21,my-1,5,1,'#2c2c30'); A(17,my+1,6,1,'#7a4444'); },
    hidden:()=>{},
  };
  (mouths[d.mouth]||mouths.calm)();
  if(d.blush===1){ A(12,21+k,3,2,'#f4a8a8'); A(25,21+k,3,2,'#f4a8a8'); }
  if(d.blush===2){ A(12,21,4,3,'#e88a7a'); A(24,21,4,3,'#e88a7a'); A(18,20,4,3,'#e89a8a'); }  // 醉漢紅鼻
  if(d.kid){ A(14,22,2,1,'#c89058'); A(24,22,2,1,'#c89058'); }                                 // 雀斑

  /* --- 髮型 --- */
  const st=d.style;
  if(st==='band'){
    A(11,4,18,4,hair); A(10,6,20,3,hair); A(12,2,4,3,hair); A(18,1,5,3,hair); A(25,3,3,3,hair);
    A(9,8,3,8,hair); A(28,8,3,8,hair);
    A(10,9,20,2,sp.band); A(30,9,3,2,sp.band); A(31,11,2,3,sp.band);     // 髮帶+結
  } else if(st==='longf'){
    A(11,3,18,5,hair); A(10,5,20,4,hair); A(19,4,2,5,_shade(hair,1.5));  // 中分線
    A(8,8,4,24,hair); A(28,8,4,24,hair); A(7,26,4,8,hair); A(29,26,4,8,hair);
    A(9,7,2,2,sp.band); A(29,7,2,2,sp.band);                              // 髮飾
  } else if(st==='pony'){
    A(11,4,18,4,hair); A(10,6,20,3,hair); A(9,8,3,6,hair); A(28,8,3,6,hair);
    A(22,1,7,3,hair); A(27,2,6,4,hair); A(30,5,5,5,hair); A(32,9,4,8,hair);  // 高馬尾
    A(25,2,2,2,'#caa242');                                                   // 金髮束
  } else if(st==='beard'){
    A(11,4,18,4,hair); A(9,3,5,3,hair); A(24,2,6,3,hair); A(8,7,3,7,hair); A(29,7,3,7,hair);
    A(13,13,6,2,hair); A(21,13,6,2,hair);                                    // 白壽眉
    A(13,22,4,2,hair); A(23,22,4,2,hair);                                    // 八字鬍
    A(14,25,12,8,hair); A(16,32,8,4,hair); A(18,35,4,2,hair);                // 長鬚
  } else if(st==='bun'){
    A(11,5,18,4,hair); A(10,7,20,2,hair); A(9,9,3,5,hair); A(28,9,3,5,hair);
    A(16,1,8,4,hair); A(23,2,6,1,'#caa242');                                 // 髮髻+簪
  } else if(st==='scarf'){
    A(10,3,20,7,'#8a6a4a'); A(9,8,4,8,'#8a6a4a'); A(27,8,4,8,'#8a6a4a');
    A(28,12,5,4,'#74573a');                                                  // 頭巾結
  } else if(st==='topknot'){
    A(11,5,18,4,hair); A(10,7,20,2,hair); A(9,9,3,6,hair); A(28,9,3,6,hair);
    A(16,0,8,4,hair); A(23,1,7,2,'#caa242');                                 // 髻+金冠
  } else if(st==='whitel'){
    A(11,3,18,5,hair); A(10,5,20,4,hair);
    A(8,8,4,26,hair); A(28,8,4,26,hair); A(7,28,4,8,hair); A(29,28,4,8,hair);
    A(10,8,20,2,'#caa242'); A(19,7,3,3,'#9a5cf0');                           // 金冠+紫晶
  } else if(st==='hood'){
    A(9,2,22,8,sp.top2); A(8,8,5,18,sp.top2); A(27,8,5,18,sp.top2);
    A(12,10,16,3,'#0e0e16');                                                 // 兜帽陰影
    A(13,22+k,14,6,sp.top2);                                                 // 蒙面
  } else if(st==='helm'){
    A(10,3,20,6,'#8d99a6'); A(9,8,22,2,'#6d7986'); A(12,1,16,3,'#9da9b6');
    A(17,0,6,2,'#c03040'); A(19,-0,2,1,'#e05060');                           // 紅纓
  } else if(st==='bald'){
    A(9,13,3,6,hair); A(28,13,3,6,hair); A(11,9,2,2,hair); A(27,9,2,2,hair);
    A(6,31,7,9,'#e8e2d2');                                                   // 肩上布巾
  } else if(st==='cap'){
    A(10,4,20,5,_shade(sp.top,.75)); A(9,8,22,2,_shade(sp.top,.6));
  } else if(st==='buns'){
    A(11,4+k,18,5,hair); A(10,7+k,20,2,hair);
    A(7,3+k,5,5,hair); A(28,3+k,5,5,hair);                                   // 雙丸子
    A(8,2+k,2,2,'#e87a9a'); A(31,2+k,2,2,'#e87a9a');                         // 髮繩
    A(9,9+k,3,5,hair); A(28,9+k,3,5,hair);
  } else { /* plain */
    A(11,5,18,4,hair); A(10,7,20,2,hair); A(9,9,3,5,hair); A(28,9,3,5,hair);
  }

  /* --- 繪製：輪廓 → 本體 --- */
  g.save();
  g.beginPath(); g.rect(x,y,80,80); g.clip();
  g.fillStyle=_OL;
  for(const r of P){ if(r[2]>0&&r[3]>0) g.fillRect(x+r[0]*u-1, y+r[1]*u-1, r[2]*u+2, r[3]*u+2); }
  for(const r of P){ if(r[2]>0&&r[3]>0){ g.fillStyle=r[4]; g.fillRect(x+r[0]*u, y+r[1]*u, r[2]*u, r[3]*u); } }
  g.restore();
}
