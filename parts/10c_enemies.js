/* ============ 敵人戰鬥圖 / 戰鬥背景 / 法術特效（美術升級版） ============
   - ENEMY_DRAW[key](g,cx,cy,t)：cx,cy 為敵人中心；雜魚約 90~110px 寬、BOSS 140~170px。
     全部用純 fillRect（單隻 < 60 個矩形）、深色輪廓 #16121a、兩階陰影、t 驅動動畫。
   - drawBattleBG(g,kind,t)：640x400 多層景深 + 動態元素（底部 100px 被面板蓋住）。
   - drawSpellFx(g,kind,targets,p)：p=0..1，0~0.2 蓄勢、0.2~0.7 高潮、0.7~1 消散。
*/

/* 4px 點陣 helper：回傳 e(gx,gy,w,h,c)，以 (ox,oy) 為格子原點、u 為像素單位 */
function _E(g,ox,oy,u){ u=u||4; return (gx,gy,w,h,c)=>{ g.fillStyle=c; g.fillRect(ox+gx*u, oy+gy*u, w*u, h*u); }; }
/* 輪廓 helper：在指定格區外擴 2px 鋪深色，先畫輪廓再畫本體即成描邊 */
function _EO(g,ox,oy,u){ u=u||4; return (gx,gy,w,h)=>{ g.fillStyle='#16121a'; g.fillRect(ox+gx*u-2, oy+gy*u-2, w*u+4, h*u+4); }; }
/* 腳下橢圓影（兩層矩形近似）：cx 中心、y 頂、w 寬。身體浮動時影子留在地面 */
function _ESH(g,cx,y,w){
  const hw=Math.round(w/2);
  g.fillStyle='rgba(10,8,18,.30)'; g.fillRect(cx-hw,y,w,6);
  g.fillStyle='rgba(10,8,18,.16)'; g.fillRect(cx-hw-8,y+1,w+16,4);
}

const ENEMY_DRAW = {
  /* ---- 野狼：26x20 格(u4, 寬104)。頭 x0-7/y3-8、軀幹 x6-21/y7-13、四腿 y14-19、尾 x22-25 擺動 ---- */
  wolf(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/240)*2);
    const ox=cx-52, oy=cy-38+bob;
    _ESH(g,cx,cy+42,86);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    o(6,7,16,7); o(1,3,7,5); o(0,5,3,2); o(7,14,2,5); o(18,14,2,5); o(22,6,2,2);
    /* 軀幹：背部受光、腹部陰影、後臀肌肉 */
    e(6,7,16,7,'#6a6a72'); e(6,7,16,2,'#8e8e98'); e(7,12,14,2,'#52525e'); e(17,8,5,5,'#787882');
    e(5,9,3,4,'#9a9aa4');                                  /* 胸前白毛 */
    /* 頭部＋口鼻（朝左） */
    e(1,3,7,5,'#7a7a84'); e(2,3,5,1,'#8e8e98'); e(6,4,3,4,'#8e8e98');
    e(0,5,3,2,'#8e8e98'); e(0,5,1,1,'#1c1820'); e(1,7,3,1,'#52525e'); e(2,8,1,1,'#f0f0f0');
    e(2,1,1,2,'#52525e'); e(6,1,1,2,'#52525e');            /* 雙耳 */
    e(3,4,1,1, ((t/2600|0)%5)?'#f03030':'#7a2020');        /* 紅眼（偶爾眨） */
    /* 四腿：近側亮、遠側暗（景深） */
    e(7,14,2,5,'#6a6a72'); e(7,18,3,1,'#7a7a84');
    e(11,14,2,4,'#4e4e58');
    e(18,14,2,5,'#6a6a72'); e(18,18,3,1,'#7a7a84');
    e(15,14,2,4,'#4e4e58');
    /* 尾巴：根部固定、尾梢以 t 上下擺 */
    e(22,6,2,2,'#6a6a72');
    const eT=_E(g,ox,oy+Math.round(Math.sin(t/170)*4),4);
    eT(23,5,2,2,'#7a7a84'); eT(24,4,2,2,'#8e8e98');
  },

  /* ---- 蝙蝠精：24x16 格(u4, 寬96)，左右以 x=12 對稱。三段拍翅(t) + 漂浮 ---- */
  bat(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/190)*5);
    const ox=cx-48, oy=cy-34+bob;
    _ESH(g,cx,cy+40,52);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    const m=(gx,gy,w,h,c)=>{ e(gx,gy,w,h,c); e(24-gx-w,gy,w,h,c); };  /* 鏡像 */
    const w=Math.floor(((Math.sin(t/130)+1)/2)*2.999);     /* 0=下 1=中 2=上 */
    o(9,2,6,10);
    /* 翅膀（內膜亮、外膜暗、一根指骨） */
    const W1='#3c2c52', W2='#2e2140', Wb='#5a4a74';
    if(w===2){ m(5,2,4,4,W1); m(1,0,4,5,W2); m(5,2,1,4,Wb); }
    else if(w===1){ m(4,5,5,3,W1); m(0,4,4,4,W2); m(4,5,1,3,Wb); }
    else { m(5,7,4,4,W1); m(1,9,4,5,W2); m(5,7,1,4,Wb); }
    /* 身體＋頭＋耳 */
    e(9,5,6,7,'#4a3a5e'); e(10,8,4,3,'#5e4a72'); e(10,5,4,1,'#6a5680');
    e(9,2,6,4,'#564468'); m(9,0,2,2,'#564468');
    m(10,3,1,1, w===2?'#fff8b0':'#f0d040');                /* 黃眼，拍翅瞬間發亮 */
    e(11,4,2,1,'#3a2c4a');                                  /* 鼻 */
    m(10,6,1,1,'#f0f0f4');                                  /* 尖牙 */
    m(10,12,1,2,'#3a2c4a');                                 /* 垂足 */
  },

  /* ---- 蛇妖：22x18 格(u4, 寬88+頭擺)。盤繞底座 y9-16、揚起頸頭 x13-19 隨 t 左右搖、吐信 ---- */
  snake(g,cx,cy,t){
    const ox=cx-44, oy=cy-30;
    _ESH(g,cx,cy+42,84);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    const hx=Math.round(Math.sin(t/350)*3);                /* 頭頸搖擺(px) */
    const eH=_E(g,ox+hx,oy,4), oH=_EO(g,ox+hx,oy,4);
    /* 盤繞身體：底圈+上圈，背部受光、腹側淡鱗、菱紋 */
    o(2,12,18,5); o(5,9,12,3);
    e(2,12,18,5,'#3a7a3a'); e(3,12,16,1,'#54a050'); e(3,16,16,1,'#a8c888');
    e(5,9,12,3,'#48904a'); e(6,9,10,1,'#5cb058');
    for(let i=0;i<5;i++) e(4+i*3,13,2,1,'#2c5e2c');
    for(let i=0;i<3;i++) e(7+i*4,10,1,1,'#2c5e2c');
    e(0,11,2,2,'#3a7a3a'); e(0,11,1,1,'#54a050');          /* 尾梢 */
    /* 頸（連接盤圈與頭，跟著 hx 擺） */
    oH(14,4,3,6);
    eH(14,4,3,6,'#48904a'); eH(14,4,1,6,'#5cb058');
    /* 眼鏡蛇頸傘＋頭 */
    oH(12,2,8,3); oH(13,0,6,3);
    eH(12,2,8,3,'#48904a'); eH(12,2,1,3,'#3a7a3a'); eH(19,2,1,3,'#3a7a3a');
    eH(13,0,6,3,'#54a050'); eH(14,0,4,1,'#68b860');
    eH(14,1,1,1,'#f0d030'); eH(17,1,1,1,'#f0d030');        /* 黃眼 */
    /* 吐信：週期性伸出分岔紅信 */
    if(((t/480|0)%3)===0){
      eH(15,3,2,2,'#e84040');
      g.fillStyle='#e84040';
      g.fillRect(ox+hx+58,oy+20,2,4); g.fillRect(ox+hx+68,oy+20,2,4);
    }
  },

  /* ---- 木妖：24x22 格(u4, 寬96)。樹冠 y0-9 隨 t 搖、樹幹臉 y9-19、枝手、根足 y19-21 ---- */
  wood(g,cx,cy,t){
    const ox=cx-48, oy=cy-44;
    _ESH(g,cx,cy+44,92);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    const sw=Math.round(Math.sin(t/330)*3);
    const eC=_E(g,ox+sw,oy,4), oC=_EO(g,ox+sw,oy,4);          /* 樹冠搖 */
    const eA=_E(g,ox+Math.round(sw/2),oy,4);                  /* 枝手半幅搖 */
    /* 根足 */
    e(4,19,5,3,'#503418'); e(15,19,5,3,'#503418');
    e(4,19,5,1,'#6a4a24'); e(15,19,5,1,'#6a4a24'); e(10,20,4,2,'#422a12');
    /* 樹幹（左受光、右陰影、裂紋） */
    o(7,9,10,11);
    e(7,9,10,11,'#6a4a24'); e(7,9,2,11,'#82602f'); e(15,9,2,11,'#4e3416');
    e(10,9,1,2,'#422a12'); e(13,17,1,3,'#422a12');
    /* 怒臉：深眼窩+黃眼(忽明忽暗)+鋸齒嘴 */
    e(8,11,3,2,'#1a0e06'); e(13,11,3,2,'#1a0e06');
    const ey=((t/260|0)%8)?'#f0d030':'#a87818';
    e(9,11,1,1,ey); e(14,11,1,1,ey);
    e(9,15,6,1,'#1a0e06'); e(10,15,1,1,'#6a4a24'); e(12,15,1,1,'#6a4a24');
    /* 枝手（樹枝+細枝爪） */
    eA(2,10,5,2,'#5a3c1c'); eA(1,8,2,3,'#5a3c1c'); eA(0,7,1,2,'#422a12'); eA(2,6,1,2,'#422a12');
    eA(17,9,5,2,'#5a3c1c'); eA(21,7,2,3,'#5a3c1c'); eA(20,5,1,2,'#422a12'); eA(23,6,1,2,'#422a12');
    /* 三層樹冠：底層暗、中層、頂層受光，下緣陰影、亮葉簇 */
    oC(2,4,20,6); oC(7,0,10,4);
    eC(2,4,20,6,'#235018'); eC(4,1,16,5,'#2c6b22'); eC(7,0,10,3,'#36802c');
    eC(8,0,6,1,'#449038'); eC(3,8,18,2,'#1a3a10');
    eC(5,3,2,1,'#48983c'); eC(12,1,2,1,'#48983c'); eC(17,4,2,1,'#48983c');
  },

  /* ---- 殭屍：24x23 格(u4, 寬96+爪)。清官帽+符紙、雙臂前伸 x0-8、跳屍(t)+歪頭(t) ---- */
  zombie(g,cx,cy,t){
    const hop=-Math.round(Math.abs(Math.sin(t/400))*5);
    const ox=cx-48, oy=cy-44+hop;
    _ESH(g,cx,cy+44,70);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    const tl=Math.round(Math.sin(t/560)*3);                /* 歪頭(px) */
    const eH=_E(g,ox+tl,oy,4), oH=_EO(g,ox+tl,oy,4);
    /* 官袍：左受光、右陰影、前襟、補子 */
    o(8,10,10,9);
    e(8,10,10,9,'#3a4458'); e(8,10,2,9,'#4a5670'); e(16,10,2,9,'#2c3444');
    e(8,18,10,1,'#2a3240'); e(12,10,1,8,'#2a3240');
    e(10,12,4,4,'#5a6a8a'); e(11,13,2,2,'#7a8aa8');
    /* 前伸雙臂（上臂+下臂錯層）＋屍爪 */
    o(1,10,8,2);
    e(1,10,8,2,'#3a4458'); e(1,10,1,2,'#2c3444'); e(0,10,1,2,'#9ab87a');
    e(2,13,7,2,'#323a4c'); e(1,13,1,2,'#8aa86a');
    g.fillStyle='#9ab87a'; g.fillRect(ox-3,oy+41,3,3); g.fillRect(ox+1,oy+53,3,3);
    /* 官靴＋白底 */
    e(9,19,3,3,'#1c2230'); e(14,19,3,3,'#1c2230');
    e(9,21,3,1,'#c8c8c8'); e(14,21,3,1,'#c8c8c8');
    /* 頭（跟 tl 歪）：青灰臉、死白眼、獠牙 */
    oH(9,3,8,6);
    eH(9,3,8,6,'#9ab87a'); eH(9,3,8,1,'#7a9860');
    eH(10,5,2,1,'#e8e8d8'); eH(14,5,2,1,'#e8e8d8');
    g.fillStyle='#b02828'; g.fillRect(ox+tl+44,oy+21,2,2); g.fillRect(ox+tl+58,oy+21,2,2);
    eH(12,7,3,1,'#3c5230'); eH(12,8,1,1,'#e8e8d8');
    /* 清朝官帽：簷、頂、紅纓珠 */
    oH(7,1,12,3);
    eH(7,2,12,1,'#16203a'); eH(7,1,2,1,'#16203a'); eH(17,1,2,1,'#16203a');
    eH(10,0,6,2,'#1c2c4e'); eH(11,0,4,1,'#2a3c64'); eH(12,-1,2,1,'#d83030');
    /* 符紙：貼於額前垂下，隨 t 輕晃 */
    const eT=_E(g,ox+tl+Math.round(Math.sin(t/220)*2),oy,4);
    eT(12,3,2,6,'#e8d878'); eT(12,3,2,1,'#c8b858');
    eT(12,4,1,1,'#c03028'); eT(13,6,1,1,'#c03028'); eT(12,8,1,1,'#c03028');
  },

  /* ---- 蜘蛛精：26x18 格(u4, 寬104)。腹 x14-25、胸 x8-15、頭 x5-8；八腳膝高於背、逐腳抬動(t) ---- */
  spider(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/230)*2);
    const ox=cx-52, oy=cy-32+bob;
    _ESH(g,cx,cy+42,100);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    /* 八腳：左膝 x1,3,5,7（y 交錯 4/3）、右側鏡像 x24,22,20,18；每腳輪流抬 3px */
    for(let k=0;k<4;k++){
      const ky=(k%2)?3:4, kx=1+k*2, rx=25-kx;
      const lifL=((((t/160)|0)+k)%4===0)?-3:0;
      const lifR=((((t/160)|0)+k+2)%4===0)?-3:0;
      const eL=_E(g,ox,oy+lifL,4), eR=_E(g,ox,oy+lifR,4);
      eL(kx,ky,9-kx,1,'#241a26');  eL(kx,ky+1,1,15+(k%2)-ky,'#241a26');
      eR(15,ky,rx-15+1,1,'#241a26'); eR(rx,ky+1,1,15+(k%2)-ky,'#241a26');
    }
    /* 腹部（大橢圓+紅色沙漏紋+吐絲器） */
    o(14,3,11,9);
    e(14,4,11,7,'#3a2a3e'); e(15,3,9,1,'#3a2a3e'); e(15,11,9,1,'#332336');
    e(16,4,6,2,'#52405a');
    e(18,6,2,2,'#c82838'); e(19,8,2,2,'#c82838');
    e(24,7,1,2,'#241a26');
    /* 胸節＋頭（朝左）：紅眼簇 */
    o(8,6,7,6); e(8,6,7,6,'#4a3648'); e(9,6,5,1,'#5e4860');
    o(5,7,3,4); e(5,7,3,4,'#4a3648');
    e(5,8,1,1,'#f05050'); e(5,10,1,1,'#d02830');
    g.fillStyle='#f05050'; g.fillRect(ox+26,oy+34,2,2); g.fillRect(ox+26,oy+40,2,2);
    /* 毒牙：上下咀嚼(t) */
    const eF=_E(g,ox,oy+((t/240|0)%2)*2,4);
    eF(5,11,1,2,'#d8d0c8'); eF(7,11,1,2,'#d8d0c8');
  },

  /* ---- 雷怪：22x22 格(u4, 寬88+電弧)。雷雲本體 y2-13、雲下雙閃電 y13-21 交替折角、電花閃爍 ---- */
  thunder(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/170)*4);
    const ox=cx-44, oy=cy-44+bob;
    _ESH(g,cx,cy+42,58);
    const e=_E(g,ox,oy,4), o=_EO(g,ox,oy,4);
    const fl=((t/110|0)%3)===0, zz=(t/110|0)%2;
    /* 雷雲：頂瘤受光、本體、側瘤、下緣暗 */
    o(2,5,18,8); o(5,2,12,5);
    e(5,2,12,5,'#6e6e8c'); e(2,5,18,8,'#5a5a74');
    e(0,7,3,4,'#4e4e66'); e(19,7,3,4,'#4e4e66');
    e(3,11,16,2,'#42425a'); e(6,2,8,1,'#8a8aa8'); e(3,5,3,1,'#7a7a96');
    /* 怒目＋鋸齒嘴 */
    e(5,5,3,1,'#2c2c40'); e(13,5,3,1,'#2c2c40');
    e(6,6,2,2, fl?'#fff8a0':'#f0e040'); e(13,6,2,2, fl?'#fff8a0':'#f0e040');
    e(8,10,1,1,'#2c2c40'); e(9,9,1,1,'#2c2c40'); e(10,10,1,1,'#2c2c40');
    e(11,9,1,1,'#2c2c40'); e(12,10,1,1,'#2c2c40');
    /* 雲下閃電 ×2：折角隨 t 左右跳 */
    e(6,13,2,3,'#f0e040'); e(5+zz*2,16,2,3,'#f0e040'); e(6+zz,19,1,2,'#f8f080');
    e(13,13,2,3,'#f0e040'); e(14-zz*2,16,2,3,'#f0e040'); e(13-zz,19,1,2,'#f8f080');
    /* 環身電花：固定點位輪流亮 */
    if(fl){
      const pts=[[0,4],[20,5],[1,12],[19,12],[10,0],[3,1]];
      const a=pts[(t/110|0)%6], b=pts[((t/110|0)+3)%6];
      e(a[0],a[1],1,1,'#fff8a0'); e(b[0],b[1],1,1,'#fff8a0');
    }
  },

  /* ---- 水魔獸 BOSS：30x22 格(u5, 寬150)。角頭 y0-8、巨口尖牙、軀幹 y8-19、爪臂、水池 y19-21、水花環繞(t) ---- */
  shuimo(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/300)*3);
    const ox=cx-75, oy=cy-66+bob;
    const e=_E(g,ox,oy,5), o=_EO(g,ox,oy,5);
    /* 水池底座（漣漪隨 t 流動） */
    const rp=(t/240|0)%3;
    e(2,19,26,3,'#1c4080'); e(2,19,26,1,'#2a5aa0');
    e(4+rp*3,19,5,1,'#5a8ad8'); e(15+rp*2,20,6,1,'#4a7ac8');
    /* 背側環繞水珠（軀幹之後畫，前側水珠最後畫） */
    for(let i=0;i<5;i++){
      const a=t/280+i*1.2566;
      if(Math.sin(a)>0) continue;
      g.fillStyle='rgba(150,190,230,.7)';
      g.fillRect(cx+Math.round(Math.cos(a)*70)-1, cy+30+Math.round(Math.sin(a)*13), 3,3);
    }
    /* 軀幹：左受光、右陰影、腹甲分節 */
    o(7,8,16,11);
    e(7,8,16,11,'#2858a8'); e(7,8,3,11,'#3a6fc4'); e(20,8,3,11,'#1c4080');
    e(11,12,8,7,'#7aa8e0');
    e(11,14,8,1,'#5588c8'); e(11,16,8,1,'#5588c8'); e(11,18,8,1,'#5588c8');
    /* 左臂入水 */
    o(3,13,4,6); e(3,13,4,6,'#2858a8'); e(3,13,1,6,'#3a6fc4'); e(2,17,3,2,'#3a6fc4');
    /* 右臂高舉利爪 */
    o(23,7,4,8); o(24,4,4,4);
    e(23,7,4,8,'#2858a8'); e(23,7,1,8,'#3a6fc4');
    e(24,4,4,4,'#3a6fc4');
    e(24,3,1,2,'#d8e8f8'); e(26,3,1,2,'#d8e8f8'); e(28,4,1,2,'#d8e8f8');
    /* 頭：冠部受光、紅眼(脈動)、黑口白牙、雙角 */
    o(8,1,14,7);
    e(8,1,14,7,'#3a6fc4'); e(9,1,12,1,'#5a8ad8'); e(8,3,14,1,'#2858a8');
    e(6,0,2,2,'#d8e8f8'); e(22,0,2,2,'#d8e8f8');
    const ep=((t/130|0)%5)<1?'#ff6050':'#f03030';
    e(10,3,2,2,ep); e(18,3,2,2,ep);
    e(9,5,12,3,'#0e2348');
    for(let i=0;i<4;i++) e(10+i*3,5,1,1,'#e8f0f8');
    for(let i=0;i<3;i++) e(11+i*3,7,1,1,'#e8f0f8');
    /* 前側環繞水珠＋兩柱噴濺 */
    for(let i=0;i<5;i++){
      const a=t/280+i*1.2566;
      if(Math.sin(a)<=0) continue;
      g.fillStyle='#cfe4f8';
      g.fillRect(cx+Math.round(Math.cos(a)*70)-2, cy+30+Math.round(Math.sin(a)*13), 5,5);
    }
    for(let j=0;j<2;j++){
      const sy=(t/9+j*37)%50;
      g.fillStyle='rgba(190,220,245,.7)';
      g.fillRect(cx-52+j*104, cy+38-sy, 3,5);
    }
  },

  /* ---- 拜月教徒：drawPerson ×2.8（腳底=cy+44）＋肩部毛皮、面疤、拄地朴刀（刃 y4-32、柄至地面） ---- */
  bandit(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/280)*2);
    const s=2.8, tx=Math.round(cx-16*s), ty=Math.round(cy+44-36*s)+bob;
    g.save(); g.translate(tx,ty); g.scale(s,s); drawPerson(g,0,12,'down',0,'bandit'); g.restore();
    /* 肩毛皮披 */
    g.fillStyle='#5a3c20'; g.fillRect(cx-20,cy-14,12,7); g.fillRect(cx+8,cy-14,12,7);
    g.fillStyle='#74522c'; g.fillRect(cx-20,cy-14,12,2); g.fillRect(cx+8,cy-14,12,2);
    /* 面疤 */
    g.fillStyle='#8a3028'; g.fillRect(cx+6,cy-27,2,8);
    /* 朴刀（左側拄地）：寬刃+亮緣+金護手+紅纓(t 飄動) */
    const wx=cx-56, wy=cy-58+bob;
    const e=_E(g,wx,wy,4), o=_EO(g,wx,wy,4);
    o(2,1,4,7); o(4,8,1,17);
    e(2,1,4,7,'#c8ccd4'); e(2,1,1,7,'#eef2f8'); e(5,1,1,7,'#9aa0ac'); e(3,0,2,1,'#c8ccd4');
    e(4,8,1,17,'#7a5a2e'); e(3,8,3,1,'#c8a040'); e(4,24,1,1,'#c8a040');
    g.fillStyle='#c03028';
    g.fillRect(wx+8+Math.round(Math.sin(t/210)*2), wy+44, 3,6);
  },

  /* ---- 林月如(敵)：drawPerson ×2.8 ＋ 腰際細劍（刃 y12-52）、金穗紅纓、裙裾外擺、髮帶飄動 ---- */
  yueru_e(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/260)*2);
    const s=2.8, tx=Math.round(cx-16*s), ty=Math.round(cy+44-36*s)+bob;
    /* 裙裾外擺（先畫在身後） */
    g.fillStyle='#d8344c'; g.fillRect(cx-30,cy+8,8,24); g.fillRect(cx+22,cy+8,8,24);
    g.fillStyle='#9c2038'; g.fillRect(cx-30,cy+26,8,6); g.fillRect(cx+22,cy+26,8,6);
    g.save(); g.translate(tx,ty); g.scale(s,s); drawPerson(g,0,12,'down',0,'yueru'); g.restore();
    /* 細劍（左側持立）：細刃+白鋒+金格+赭柄+飄動劍穗 */
    const wx=cx-54, wy=cy-56+bob;
    const e=_E(g,wx,wy,4), o=_EO(g,wx,wy,4);
    o(3,2,1,12);
    e(3,3,1,10,'#dde4ee'); e(3,2,1,1,'#f4f8ff');
    g.fillStyle='#ffffff'; g.fillRect(wx+13,wy+16,1,16);
    e(2,13,3,1,'#c8a040'); e(3,14,1,3,'#7a2838'); e(3,17,1,1,'#c8a040');
    g.fillStyle='#e85060';
    g.fillRect(wx+8+Math.round(Math.sin(t/230)*3), wy+72, 3,8);
    /* 髮帶飄動 */
    g.fillStyle='#f0d060';
    g.fillRect(cx+15+Math.round(Math.sin(t/260)*2), cy-44, 5,3);
    g.fillRect(cx+19+Math.round(Math.sin(t/260+1)*2), cy-40, 4,3);
  },

  /* ---- 拜月教主 BOSS：月輪光環(後)→大披風(後)→drawPerson ×3.4→紫氣環繞(前)＋星芒。總寬約 150 ---- */
  baiyue(g,cx,cy,t){
    const bob=Math.round(Math.sin(t/320)*3);
    const s=3.4, tx=Math.round(cx-16*s), ty=Math.round(cy+48-36*s)+bob;
    /* 月輪：8 段矩形拼環（中心 cx,cy-38、半徑約 44），亮度隨 t 脈動 */
    const ha=(0.35+0.2*Math.sin(t/350)).toFixed(3);
    g.fillStyle=`rgba(240,214,120,${ha})`;
    g.fillRect(cx-16,cy-84,32,6); g.fillRect(cx-16,cy+2,32,6);
    g.fillRect(cx-46,cy-54,6,32); g.fillRect(cx+40,cy-54,6,32);
    g.fillRect(cx-38,cy-72,10,10); g.fillRect(cx+28,cy-72,10,10);
    g.fillRect(cx-38,cy-14,10,10); g.fillRect(cx+28,cy-14,10,10);
    /* 頭頂月輪寶珠（殘月陰影） */
    g.fillStyle='#e8e0c0'; g.fillRect(cx-8,cy-90,16,14);
    g.fillStyle='#fbf6e2'; g.fillRect(cx-5,cy-87,10,8);
    g.fillStyle='rgba(90,58,138,.45)'; g.fillRect(cx-1,cy-89,8,12);
    /* 背側紫氣（身後） */
    for(let i=0;i<6;i++){
      const a=t/430+i*1.047;
      if(Math.sin(a)>0) continue;
      const mx=cx+Math.round(Math.cos(a)*58), my=cy-2+Math.round(Math.sin(a)*30);
      g.fillStyle='rgba(140,76,200,.4)';
      g.fillRect(mx-5,my-2,10,5); g.fillRect(mx-2,my-5,5,3);
    }
    /* 大披風：肩→裾三層加寬，下襬隨 t 微擺、左緣受光 */
    const bx=Math.round(Math.sin(t/300)*4);
    g.fillStyle='#46286e'; g.fillRect(cx-26,cy-34,52,16);
    g.fillStyle='#3a2258'; g.fillRect(cx-36,cy-20,72,30);
    g.fillStyle='#2e1a46'; g.fillRect(cx-46+bx,cy+8,92,30);
    g.fillStyle='#5a3a8a'; g.fillRect(cx-46+bx,cy+8,4,30); g.fillRect(cx-36,cy-20,3,28);
    g.fillStyle='#241436'; g.fillRect(cx+42+bx,cy+8,4,30);
    g.save(); g.translate(tx,ty); g.scale(s,s); drawPerson(g,0,12,'down',0,'baiyue'); g.restore();
    /* 前側紫氣（身前） */
    for(let i=0;i<6;i++){
      const a=t/430+i*1.047;
      if(Math.sin(a)<=0) continue;
      const mx=cx+Math.round(Math.cos(a)*58), my=cy-2+Math.round(Math.sin(a)*30);
      g.fillStyle='rgba(186,110,244,.55)';
      g.fillRect(mx-5,my-2,10,5); g.fillRect(mx-2,my-5,5,3);
    }
    /* 光環星芒：四點輪流閃 */
    const gp=(t/180|0)%4;
    const pts=[[cx-34,cy-70],[cx+30,cy-76],[cx-44,cy-20],[cx+40,cy-30]];
    g.fillStyle='#f8f0c8';
    g.fillRect(pts[gp][0]-1,pts[gp][1]-4,2,8); g.fillRect(pts[gp][0]-4,pts[gp][1]-1,8,2);
  },
};

/* ============ 戰鬥背景：640x400 多層景深＋動態元素 ============ */
function drawBattleBG(g, kind, t){
  const grd=(c1,c2)=>{ const gr=g.createLinearGradient(0,0,0,400); gr.addColorStop(0,c1); gr.addColorStop(1,c2); g.fillStyle=gr; g.fillRect(0,0,640,400); };

  if(kind==='forest'){
    /* 層次：天光漸層→遠樹影帶 y55-135→中景樹(幹+冠) 地平 228→光柱→地面草斑→光斑搖曳→螢火→邊框樹影 */
    grd('#0a1a10','#1e4418');
    const R=srand(101);
    g.fillStyle='#0a1808';
    for(let i=0;i<16;i++){ const x=i*40+R()*20-10, h=40+R()*45; g.fillRect(x,135-h,34,h); }
    g.fillRect(0,118,640,24);
    for(let i=0;i<7;i++){
      const x=14+i*92+R()*26, h=95+R()*50, r=26+R()*14;
      g.fillStyle='#241a12'; g.fillRect(x,228-h,13,h);
      g.fillStyle='#3a2a1a'; g.fillRect(x,228-h,4,h);
      g.fillStyle='#143012'; g.beginPath(); g.arc(x+7,228-h+6,r,0,7); g.fill();
      g.fillStyle='#1b3d16'; g.beginPath(); g.arc(x-4,228-h+14,r*0.6,0,7); g.fill();
      g.fillStyle='#224a1a'; g.beginPath(); g.arc(x+16,228-h-4,r*0.55,0,7); g.fill();
    }
    for(let i=0;i<3;i++){
      g.save(); g.translate(110+i*190,0); g.rotate(0.22);
      g.fillStyle=`rgba(220,255,170,${(0.05+0.035*Math.sin(t/900+i*2.1)).toFixed(3)})`;
      g.fillRect(-20,-40,44,380); g.restore();
    }
    g.fillStyle='#2a5a20'; g.fillRect(0,228,640,172);
    g.fillStyle='#234e1b'; for(let i=0;i<24;i++) g.fillRect(R()*614,232+R()*160,26,7);
    g.fillStyle='#3a7028'; for(let i=0;i<20;i++){ const x=R()*630,y=236+R()*150; g.fillRect(x,y,2,5); g.fillRect(x+3,y+2,2,4); }
    for(let i=0;i<6;i++){
      const x=40+i*105+R()*40, y=245+R()*90;
      const a=0.05+0.05*(0.5+0.5*Math.sin(t/650+i*1.9));
      g.fillStyle=`rgba(220,255,170,${a.toFixed(3)})`;
      g.fillRect(x-22,y-7,44,14); g.fillRect(x-14,y-11,28,22);
    }
    for(let i=0;i<4;i++){
      const fx=90+i*150+Math.sin(t/900+i*2.2)*26, fy=150+Math.sin(t/700+i*1.4)*30;
      const a=Math.max(0,0.4+0.4*Math.sin(t/260+i*2.6));
      g.fillStyle=`rgba(220,255,140,${a.toFixed(3)})`; g.fillRect(fx,fy,3,3);
    }
    g.fillStyle='rgba(6,14,4,.8)'; g.fillRect(0,0,24,400); g.fillRect(616,0,24,400);
    g.fillStyle='rgba(6,14,4,.55)'; g.fillRect(0,0,640,30);

  } else if(kind==='shore'){
    /* 層次：夜空→星(明滅)→滿月+月暈→遠山→海面(波光列+月光倒影柱)→濕沙線(t)→沙灘 */
    grd('#0a1430','#1c3a6a');
    const R=srand(207);
    for(let i=0;i<26;i++){
      const x=R()*640, y=R()*120, a=Math.max(0,0.35+0.5*Math.sin(t/300+i*7));
      g.fillStyle=`rgba(230,238,255,${a.toFixed(3)})`; g.fillRect(x,y,i%5?1:2,i%5?1:2);
    }
    g.fillStyle='rgba(240,236,210,.12)'; g.beginPath(); g.arc(520,70,36,0,7); g.fill();
    g.fillStyle='#f0ecd8'; g.beginPath(); g.arc(520,70,24,0,7); g.fill();
    g.fillStyle='#d8d2b8'; g.fillRect(510,62,7,6); g.fillRect(524,76,6,5); g.fillRect(520,58,4,4);
    g.fillStyle='#0e2240';
    g.fillRect(0,150,200,24); g.fillRect(60,138,160,36); g.fillRect(420,144,220,30);
    g.fillStyle='#1c4474'; g.fillRect(0,172,640,108);
    for(let r=0;r<8;r++){
      const wy=178+r*12;
      for(let k=0;k<5;k++){
        const wx=((t*(0.02+r*0.005))+k*140+r*37)%700-30;
        g.fillStyle=`rgba(150,200,245,${(0.10+r*0.02).toFixed(3)})`;
        g.fillRect(wx,wy+Math.sin(t/500+r)*1.5,36+r*4,2);
      }
    }
    for(let r=0;r<7;r++){
      const wx=492+((t/40+r*23)%5)*8;
      g.fillStyle=`rgba(240,236,200,${(0.22+0.1*Math.sin(t/220+r)).toFixed(3)})`;
      g.fillRect(wx,182+r*13,56-((t/60+r*31)%4)*8,2);
    }
    g.fillStyle='#a89368'; g.fillRect(0,276,640,16);
    g.fillStyle='#c8b888'; g.fillRect(0,290,640,110);
    for(let x=0;x<640;x+=16){
      const fy=278+Math.sin(t/420+x*0.05)*3;
      g.fillStyle='rgba(230,240,245,.6)'; g.fillRect(x,fy,12,3);
    }
    g.fillStyle='#b0a070'; for(let i=0;i<14;i++) g.fillRect(R()*620,300+R()*90,5+R()*6,3);

  } else if(kind==='hall'){
    /* 層次：木板牆→屏風/匾額→橫樑→紅柱(金箍)→燈籠(燭光閃爍+光暈)→木地板+紅毯 */
    grd('#181009','#2c2014');
    const R=srand(202);
    g.fillStyle='#241a10'; g.fillRect(0,0,640,252);
    g.fillStyle='#2e2114'; for(let i=0;i<10;i++) g.fillRect(i*64,0,30,252);
    g.fillStyle='#191107'; for(let i=0;i<11;i++) g.fillRect(i*64-2,0,3,252);
    g.fillStyle='#3a2a18'; g.fillRect(250,60,140,150);
    g.fillStyle='#46331e'; g.fillRect(256,66,128,138);
    g.fillStyle='rgba(110,140,120,.45)';
    g.fillRect(272,124,28,40); g.fillRect(308,102,40,62); g.fillRect(352,132,24,32);
    g.fillStyle='#8a6a3a'; g.fillRect(250,60,140,4);
    g.fillStyle='#1c130a'; g.fillRect(270,26,100,26);
    g.fillStyle='#c8a040'; g.fillRect(270,26,100,3); g.fillRect(270,49,100,3);
    g.fillRect(286,34,10,10); g.fillRect(314,34,10,10); g.fillRect(342,34,10,10);
    g.fillStyle='#15100a'; g.fillRect(0,0,640,22);
    g.fillStyle='#241a10'; g.fillRect(0,18,640,4);
    for(let i=0;i<4;i++){
      const x=58+i*156;
      g.fillStyle='#7a2020'; g.fillRect(x,24,26,242);
      g.fillStyle='#a83434'; g.fillRect(x,24,10,242);
      g.fillStyle='#c84848'; g.fillRect(x,24,4,242);
      g.fillStyle='#c8a040'; g.fillRect(x-2,24,30,7); g.fillRect(x-2,259,30,7);
    }
    for(let i=0;i<3;i++){
      const x=149+i*156, fl=0.5+0.5*Math.sin(t/170+i*2.1);
      const gr2=g.createRadialGradient(x,72,4,x,72,46+fl*8);
      gr2.addColorStop(0,`rgba(255,170,70,${(0.30+fl*0.15).toFixed(3)})`); gr2.addColorStop(1,'rgba(255,170,70,0)');
      g.fillStyle=gr2; g.fillRect(x-56,18,112,110);
      g.fillStyle='#1c130a'; g.fillRect(x-1,22,2,26);
      g.fillStyle='#c03028'; g.fillRect(x-12,52,24,30); g.fillRect(x-9,48,18,4); g.fillRect(x-9,82,18,4);
      g.fillStyle=`rgba(255,220,120,${(0.5+fl*0.4).toFixed(3)})`; g.fillRect(x-6,58,12,18);
      g.fillStyle='rgba(90,20,16,.8)'; g.fillRect(x-4,52,2,30); g.fillRect(x+2,52,2,30);
      g.fillStyle='#c8a040'; g.fillRect(x-7,44,14,4); g.fillRect(x-7,86,14,4); g.fillRect(x-1,90,2,8);
    }
    g.fillStyle='#4a3522'; g.fillRect(0,266,640,134);
    g.fillStyle='#3a2a18'; for(let y=266;y<400;y+=18) g.fillRect(0,y,640,2);
    for(let r=0;r<7;r++){ g.fillStyle='#3a2a18'; for(let k=0;k<4;k++) g.fillRect(((r*97)%160)+k*160,268+r*18,2,16); }
    for(let i=0;i<3;i++){
      const x=149+i*156, fl=0.5+0.5*Math.sin(t/170+i*2.1);
      g.fillStyle=`rgba(255,190,90,${(0.05+fl*0.04).toFixed(3)})`; g.fillRect(x-44,266,88,134);
    }
    g.fillStyle='#8a2424'; g.fillRect(254,266,132,134);
    g.fillStyle='#c8a040'; g.fillRect(254,266,4,134); g.fillRect(382,266,4,134);
    g.fillStyle='#701c1c'; for(let y=274;y<392;y+=20) g.fillRect(266,y,108,3);

  } else if(kind==='arena'){
    /* 層次：晴空+飄雲(t)→遠景瓦頂+院牆→看台(柵欄/兩排人群)→旗幟(5段波動)→紅橫幅「比武招親」→擂台 y222+ */
    grd('#5a88b8','#b8d0dc');
    const R=srand(303);
    for(let i=0;i<3;i++){
      const x=((t*0.012)+i*260)%760-60, y=30+i*22;
      g.fillStyle='rgba(255,255,255,.75)';
      g.fillRect(x,y,64,12); g.fillRect(x+12,y-7,40,9); g.fillRect(x+30,y+10,44,8);
    }
    for(let i=0;i<3;i++){
      const x=30+i*220;
      g.fillStyle='#3a4658'; g.fillRect(x,108,168,16); g.fillRect(x+16,96,136,12);
      g.fillStyle='#2a3444'; g.fillRect(x-6,104,180,6);
      g.fillStyle='#3a4658'; g.fillRect(x-10,98,10,8); g.fillRect(x+168,98,10,8);
    }
    g.fillStyle='#8a8070'; g.fillRect(0,124,640,6);
    g.fillStyle='#c8bca4'; g.fillRect(0,130,640,34);
    g.fillStyle='#6a4e2e'; g.fillRect(0,164,640,58);
    g.fillStyle='#54381e'; for(let i=0;i<9;i++) g.fillRect(i*80,164,8,58);
    const hcol=['#a04030','#3a5fc8','#4a7a5a','#8a6a4a','#7a4a8a','#b88828'];
    for(let i=0;i<26;i++){
      const x=8+i*24+R()*8, row=i%2, y=168+row*26;
      const bb=((i+((t/400)|0))%7===0)?1:0;
      g.fillStyle='#e8c098'; g.fillRect(x,y+bb,7,7);
      g.fillStyle=hcol[i%6]; g.fillRect(x-1,y+7+bb,9,12);
    }
    for(let i=0;i<4;i++){
      const x=[52,196,420,564][i];
      g.fillStyle='#54381e'; g.fillRect(x,104,4,66);
      for(let s=0;s<5;s++){
        const sway=Math.sin(t/240+i*1.3+s*0.55)*(2+s*1.7);
        g.fillStyle=s%2?'#c03028':'#d84838';
        g.fillRect(x+4+sway,106+s*7,30-s*3,7);
      }
    }
    const bs=Math.sin(t/520)*2;
    g.fillStyle='#5a3a1a'; g.fillRect(206+bs,6,3,24); g.fillRect(430+bs,6,3,24);
    g.fillStyle='#a82020'; g.fillRect(190+bs,28,260,40);
    g.fillStyle='#c8a040'; g.fillRect(190+bs,28,260,4); g.fillRect(190+bs,64,260,4);
    g.fillRect(190+bs,28,4,40); g.fillRect(446+bs,28,4,40);
    g.fillStyle='#c03028'; g.fillRect(198+bs,36,244,24);
    g.save(); g.font='25px serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle='#5a1010'; g.fillText('比 武 招 親',322+bs,50);
    g.fillStyle='#f0d878'; g.fillText('比 武 招 親',320+bs,48);
    g.restore();
    g.fillStyle='#c8a040';
    g.fillRect(196+bs*1.5,68,4,12); g.fillRect(440+bs*1.5,68,4,12);
    /* 擂台 */
    g.fillStyle='#8a6a3a'; g.fillRect(0,222,640,12);
    g.fillStyle='#a8845c'; g.fillRect(0,222,640,4);
    g.fillStyle='#c8a878'; g.fillRect(0,234,640,166);
    g.fillStyle='#a8885c'; for(let i=0;i<13;i++) g.fillRect(i*52,234,3,166);
    g.fillStyle='#b8966a'; for(let i=0;i<10;i++) g.fillRect(R()*600,250+R()*130,20+R()*16,3);
    for(const x of [30,594]){
      g.fillStyle='#a03030'; g.fillRect(x,186,16,48);
      g.fillStyle='#c84848'; g.fillRect(x,186,5,48);
      g.fillStyle='#c8a040'; g.fillRect(x-2,182,20,6);
    }
    g.fillStyle='#d8c8a0';
    for(let s=0;s<5;s++) g.fillRect(46+s*106,192+Math.sin((s+0.5)/5*Math.PI)*9,106,3);

  } else if(kind==='tower'){
    /* 層次：石磚牆(交丁)→符文巨柱(微光脈動)→紫霧帶(t 流動)→魔法陣地板→浮游光點(上升) */
    grd('#120e1c','#262038');
    for(let r=0;r<10;r++) for(let c=0;c<11;c++){
      const x=c*64-(r%2)*32;
      g.fillStyle=(r*11+c)%3?'#221a30':'#261e36'; g.fillRect(x,r*30,62,28);
    }
    for(let i=0;i<5;i++){
      const x=32+i*144;
      g.fillStyle='#46365e'; g.fillRect(x-4,18,38,12);
      g.fillStyle='#322648'; g.fillRect(x,30,30,272);
      g.fillStyle='#46365e'; g.fillRect(x,30,8,272);
      g.fillStyle='#241a36'; g.fillRect(x+24,30,6,272);
      g.fillStyle='#46365e'; g.fillRect(x-4,298,38,14);
      for(let rj=0;rj<3;rj++){
        const y=66+rj*82, a=0.32+0.3*Math.sin(t/420+(i*3+rj)*1.3);
        g.fillStyle=`rgba(146,80,220,${Math.max(0,a*0.35).toFixed(3)})`; g.fillRect(x+3,y-5,24,24);
        g.fillStyle=`rgba(200,140,255,${Math.max(0,a).toFixed(3)})`;
        g.fillRect(x+13,y,3,13); g.fillRect(x+9,y+3,4,2); g.fillRect(x+17,y+7,4,2);
      }
    }
    for(let i=0;i<3;i++){
      const y=[150,216,276][i];
      for(let k=0;k<2;k++){
        const bx=((t*(0.018+i*0.008))+k*370+i*130)%740-100;
        g.fillStyle=`rgba(150,90,220,${(0.06+i*0.02).toFixed(3)})`;
        g.fillRect(bx,y,180,24); g.fillRect(bx+38,y-8,104,12);
      }
    }
    g.fillStyle='#1c1626'; g.fillRect(0,302,640,98);
    g.fillStyle='#140f1e';
    for(let y=302;y<400;y+=24) g.fillRect(0,y,640,2);
    for(let c=0;c<11;c++) g.fillRect(c*64,302,2,98);
    const ca=0.18+0.1*Math.sin(t/500);
    g.strokeStyle=`rgba(176,110,244,${ca.toFixed(3)})`; g.lineWidth=2;
    g.beginPath(); g.ellipse(320,350,150,32,0,0,6.3); g.stroke();
    g.beginPath(); g.ellipse(320,350,100,21,0,0,6.3); g.stroke();
    for(let i=0;i<6;i++){
      const a=t/800+i*1.047;
      g.fillStyle=`rgba(200,140,255,${ca.toFixed(3)})`;
      g.fillRect(320+Math.cos(a)*150-2,350+Math.sin(a)*32-2,4,4);
    }
    for(let i=0;i<7;i++){
      const yy=400-((t/18+i*61)%330), xx=40+i*88+Math.sin(t/500+i)*14;
      g.fillStyle='rgba(196,140,255,.55)'; g.fillRect(xx,yy,2,2);
      g.fillStyle='rgba(196,140,255,.18)'; g.fillRect(xx-2,yy-2,6,6);
    }
    g.lineWidth=1;

  } else if(kind==='cave'){
    /* 層次：岩壁層理+裂縫→鐘乳石(頂)→水晶簇(脈動光)→滴水(t 循環+落地漣漪)→地面碎石+石筍 */
    grd('#0d0a12','#201a26');
    const R=srand(505);
    g.fillStyle='#1c1622'; g.fillRect(0,0,640,262);
    g.fillStyle='#140f1a';
    for(const y of [56,118,176,232]) for(let k=0;k<8;k++) g.fillRect(k*80,y+R()*8-4,80,3);
    g.fillStyle='#0e0a12';
    for(let i=0;i<6;i++){ const x=40+i*110+R()*30; g.fillRect(x,R()*40,3,50); g.fillRect(x+R()*10-5,46,3,60); }
    for(let i=0;i<9;i++){
      const x=R()*610, h=28+R()*52;
      g.fillStyle='#2a2232';
      g.fillRect(x,0,18,h*0.5); g.fillRect(x+4,0,10,h*0.8); g.fillRect(x+7,0,4,h);
      g.fillStyle='#3a3046'; g.fillRect(x+1,0,3,h*0.45);
    }
    const cps=[[110,256],[470,250],[298,124]];
    for(let i=0;i<3;i++){
      const x=cps[i][0], y=cps[i][1];
      const a=0.10+0.08*Math.sin(t/480+i*2.0);
      g.fillStyle=`rgba(80,220,210,${Math.max(0,a).toFixed(3)})`; g.fillRect(x-14,y-44,56,52);
      g.fillStyle='#1e7a76'; g.fillRect(x,y-22,8,22); g.fillRect(x+9,y-30,9,30); g.fillRect(x+19,y-16,7,16);
      g.fillStyle='#3ec8c0'; g.fillRect(x+1,y-22,4,8); g.fillRect(x+10,y-30,5,10); g.fillRect(x+20,y-16,3,6);
      g.fillStyle='#8ff0e8'; g.fillRect(x+2,y-22,2,3); g.fillRect(x+11,y-30,2,4);
    }
    for(let j=0;j<2;j++){
      const dp=(t/950+j*0.45)%1, dx=[210,455][j];
      g.fillStyle='rgba(170,210,235,.85)'; g.fillRect(dx,56+dp*196,2,6);
      if(dp>0.9){
        g.fillStyle='rgba(170,210,235,.5)';
        const r=(dp-0.9)*120;
        g.fillRect(dx-r,260,r*2,2); g.fillRect(dx-r*0.5,257,r,2);
      }
    }
    g.fillStyle='#241c2a'; g.fillRect(0,262,640,138);
    for(let i=0;i<14;i++){
      const x=R()*620, y=270+R()*116, w=8+R()*10;
      g.fillStyle='#2e2434'; g.fillRect(x,y,w,5+R()*4);
      g.fillStyle='#3a2f42'; g.fillRect(x,y,w,2);
    }
    for(let i=0;i<4;i++){
      const x=30+i*170+R()*40, h=14+R()*22;
      g.fillStyle='#2a2232'; g.fillRect(x+4,262-h,6,h); g.fillRect(x,262-h*0.5,14,h*0.5);
      g.fillStyle='#3a3046'; g.fillRect(x+4,262-h,2,h*0.6);
    }
    g.fillStyle=`rgba(120,140,180,${(0.04+0.02*Math.sin(t/800)).toFixed(3)})`;
    g.fillRect(((t*0.015)%760)-120,210,240,40);

  } else {
    /* 預設：夜原野——星空→殘月→遠山兩層→草原→流霧(t) */
    grd('#101824','#1e3048');
    const R=srand(606);
    for(let i=0;i<20;i++){
      const a=Math.max(0,0.3+0.5*Math.sin(t/340+i*5));
      g.fillStyle=`rgba(220,230,250,${a.toFixed(3)})`; g.fillRect(R()*640,R()*110,i%6?1:2,i%6?1:2);
    }
    g.fillStyle='#e8e4c8'; g.beginPath(); g.arc(98,62,18,0,7); g.fill();
    g.fillStyle='#16203a'; g.beginPath(); g.arc(106,56,16,0,7); g.fill();
    g.fillStyle='#16263c'; g.fillRect(0,150,640,50);
    g.fillStyle='#1a2c34'; for(let i=0;i<7;i++){ const x=i*100-20, h=26+R()*30; g.fillRect(x,200-h,110,h); }
    g.fillStyle='#22382a'; g.fillRect(0,200,640,200);
    g.fillStyle='#1c3024'; for(let i=0;i<20;i++) g.fillRect(R()*620,210+R()*180,24,6);
    g.fillStyle='#2e4a34'; for(let i=0;i<16;i++){ const x=R()*630,y=214+R()*170; g.fillRect(x,y,2,5); g.fillRect(x+3,y+1,2,4); }
    for(let k=0;k<2;k++){
      const bx=((t*0.02)+k*400)%800-160;
      g.fillStyle='rgba(170,190,220,.07)'; g.fillRect(bx,196,260,22); g.fillRect(bx+50,188,150,12);
    }
  }
  g.lineWidth=1;
}

/* ============ 法術特效：p=0..1（0~0.2 蓄勢、0.2~0.7 高潮、0.7~1 消散） ============ */
function drawSpellFx(g, kind, targets, p){
  p=Math.max(0,Math.min(1,p));
  const tgts=(targets&&targets.length)?targets:(kind==='heal'?[{x:218,y:330}]:[{x:320,y:185}]);
  const step=Math.floor(p*40);
  const R=srand(step*37+(kind==='fire'?5:kind==='thunder'?11:kind==='water'?17:kind==='wind'?23:kind==='heal'?29:3));
  const wu=Math.min(1,p/0.2);                       /* 蓄勢進度 0..1 */
  const qc=Math.max(0,Math.min(1,(p-0.2)/0.5));     /* 高潮進度 0..1 */
  const qf=Math.max(0,Math.min(1,(p-0.7)/0.3));     /* 消散進度 0..1 */
  const out=1-qf;

  if(kind==='sword'){
    /* 蓄勢=目標十字聚光收束；高潮=三道交叉劍光依序掃過(亮芯+兩層藍殘影+起手白斬)；尾段白閃淡出 */
    for(const tg of tgts){
      const x=tg.x, y=tg.y-12;
      if(p<0.2){
        g.globalAlpha=wu; g.fillStyle='#cfe0ff';
        const r=Math.round(30-wu*22);
        g.fillRect(x-1,y-r-10,3,12); g.fillRect(x-1,y+r-2,3,12);
        g.fillRect(x-r-10,y-1,12,3); g.fillRect(x+r-2,y-1,12,3);
        g.fillStyle='#ffffff'; g.fillRect(x-2,y-2,5,5);
      } else {
        const angs=[-0.7,0.15,0.9];
        for(let i=0;i<3;i++){
          const lp=Math.max(0,Math.min(1,(qc-i*0.2)/0.42));
          if(lp<=0) continue;
          const off=Math.round((lp-0.5)*120);
          g.save(); g.translate(x,y); g.rotate(angs[i]);
          for(let k=0;k<3;k++){
            g.globalAlpha=Math.max(0,out*(0.95-k*0.32)*(1-lp*0.4));
            g.fillStyle=k===0?'#f4f8ff':(k===1?'#a8c8f8':'#5a80d8');
            g.fillRect(-90,off-15*k-(5-k),180,5-k);
          }
          if(lp<0.35){
            g.globalAlpha=out; g.fillStyle='#ffffff';
            g.fillRect(-3,off-3,7,7); g.fillRect(-14,off-1,29,3);
          }
          g.restore();
        }
      }
    }
    if(p>=0.2&&p<0.3){ g.globalAlpha=(0.3-p)*3; g.fillStyle='#dce8ff'; g.fillRect(0,0,640,400); }

  } else if(kind==='fire'){
    /* 蓄勢=腳下紅光+火星聚攏；高潮=六條火舌竄升(紅→橙→黃→白芯)；消散=餘燼平滑飄升+煙 */
    for(const tg of tgts){
      const fx=tg.x, fy=tg.y+42;
      g.globalAlpha=Math.min(1,p*4)*Math.max(0.25,out);
      g.fillStyle='rgba(255,90,20,.4)'; g.fillRect(fx-46,fy-5,92,10); g.fillRect(fx-32,fy-9,64,18);
      if(p<0.2){
        g.globalAlpha=wu;
        for(let i=0;i<7;i++){
          const a=i*0.9+0.4, rr=(1-wu)*52+6;
          g.fillStyle=i%2?'#f8a030':'#e85020';
          g.fillRect(fx+Math.round(Math.cos(a)*rr), fy-6+Math.round(Math.sin(a)*rr*0.4)-Math.round(wu*8), 4,4);
        }
      } else {
        const hgt=(1-Math.pow(1-qc,2))*115;
        const segc=['#a82818','#e85020','#f8a030','#f8e070'], segh=[0.34,0.3,0.22,0.14];
        for(let i=0;i<6;i++){
          const lx=fx-30+i*12+Math.round(R()*6-3);
          const hh=hgt*(0.55+R()*0.5)*out;
          let yy=fy;
          for(let s=0;s<4;s++){
            const sh=Math.max(2,hh*segh[s]), w=12-s*3;
            yy-=sh;
            g.globalAlpha=out*(0.95-s*0.06);
            g.fillStyle=segc[s];
            g.fillRect(Math.round(lx-w/2),Math.round(yy),w,Math.ceil(sh));
          }
        }
        if(qc>0.25){ g.globalAlpha=out*0.8; g.fillStyle='#fff8d0'; g.fillRect(fx-4,fy-hgt*0.5,8,Math.max(2,hgt*0.45)); }
      }
      if(p>0.45){
        const ep=(p-0.45)/0.55;
        for(let i=0;i<9;i++){
          const ex=fx-36+(i*53)%72+Math.round(Math.sin(p*22+i*1.7)*7);
          const ey=fy-18-Math.round(ep*95*(0.5+(i%4)*0.18));
          g.globalAlpha=Math.max(0,(1-ep)*(0.55+(i%3)*0.2));
          g.fillStyle=i%3?'#f8c050':'#f06028';
          g.fillRect(ex,ey,3,3);
        }
        g.globalAlpha=(1-ep)*0.25; g.fillStyle='#5a5a66';
        g.fillRect(fx-16,fy-110-ep*30,32,18); g.fillRect(fx-7,fy-122-ep*34,18,12);
      }
    }

  } else if(kind==='thunder'){
    /* 蓄勢=天色變暗+雲端蓄電；高潮=七段折線閃電擊落(光暈+白芯+兩處分岔)+落點星芒+白閃；消散=殘光柱+地面電花 */
    g.fillStyle=`rgba(8,6,26,${(0.32*Math.min(1,p*5)*out).toFixed(3)})`; g.fillRect(0,0,640,400);
    for(const tg of tgts){
      const x=tg.x, gy=tg.y+34;
      if(p<0.18){
        g.globalAlpha=wu; g.fillStyle='#f8f4b0'; g.fillRect(x-16,0,32,5);
        if(step%2){ g.fillStyle='#fffce0'; g.fillRect(x-5,2,10,9); }
        g.fillStyle='#e8e060'; g.fillRect(x-24+step*3,6,3,3); g.fillRect(x+21-step*3,9,3,3);
      } else if(p<0.78){
        if(step%4!==3){
          let px=x+Math.round(R()*26-13), py=-4;
          const segH=(gy+4)/7;
          for(let s=0;s<7;s++){
            const nx=(s===6)?x:x+Math.round((R()*2-1)*30);
            g.globalAlpha=out*0.5; g.fillStyle='#f0e060';
            g.fillRect(Math.min(px,nx)-4,py-2,Math.abs(nx-px)+11,6);
            g.fillRect(nx-5,py,11,segH+4);
            g.globalAlpha=out; g.fillStyle='#ffffff';
            g.fillRect(Math.min(px,nx)-1,py,Math.abs(nx-px)+4,3);
            g.fillRect(nx-2,py,5,segH+2);
            if(s===2||s===4){
              const bd=(s===2)?-1:1;
              g.globalAlpha=out*0.8; g.fillStyle='#f8f0a0';
              g.fillRect(nx+bd*6,py+6,3,18); g.fillRect(nx+bd*16,py+20,3,16);
            }
            px=nx; py+=segH;
          }
        }
        if(qc<0.5){
          g.globalAlpha=out; g.fillStyle='#fffce0';
          g.fillRect(x-20,gy-2,40,4); g.fillRect(x-2,gy-16,4,32); g.fillRect(x-9,gy-9,18,18);
        }
        if(qc<0.22){ g.globalAlpha=(0.22-qc)*2.6; g.fillStyle='#ffffff'; g.fillRect(0,0,640,400); }
      } else {
        g.globalAlpha=out*0.5; g.fillStyle='#f0e890'; g.fillRect(x-4,0,8,gy);
        g.globalAlpha=out;
        for(let i=0;i<5;i++){
          const sx=x-30+i*15, sy=gy-Math.abs(Math.sin(p*30+i*1.9))*14;
          g.fillStyle=i%2?'#fff8c0':'#e8d850'; g.fillRect(sx,Math.round(sy),3,3);
        }
      }
    }

  } else if(kind==='water'){
    /* 蓄勢=水珠聚攏+水窪；高潮=三層水柱湧起(波瓣搖曳)+冠頂水珠扇形拋灑；全程藍波紋錯相擴散；消散=水柱回落 */
    for(const tg of tgts){
      const x=tg.x, by=tg.y+40;
      for(let i=0;i<3;i++){
        const pr=p*1.5-i*0.22;
        if(pr<=0||pr>=1) continue;
        g.globalAlpha=(1-pr)*0.8; g.strokeStyle='#8cc8ff'; g.lineWidth=2;
        g.beginPath(); g.ellipse(x,by,12+pr*68,(12+pr*68)*0.26,0,0,6.3); g.stroke();
      }
      if(p<0.2){
        g.globalAlpha=wu*0.5; g.fillStyle='#3a78c8'; g.fillRect(x-24,by-4,48,8);
        g.globalAlpha=wu*0.9; g.fillStyle='#5aa0e8';
        for(let i=0;i<6;i++){
          const a=i*1.05, rr=(1-wu)*46+8;
          g.fillRect(x+Math.round(Math.cos(a)*rr), by-26+Math.round(wu*22)+Math.round(Math.sin(a)*rr*0.3), 4,4);
        }
      } else {
        const h=Math.round((1-Math.pow(1-qc,3))*115*(1-qf*0.85));
        if(h>4){
          g.globalAlpha=Math.min(1,out+0.15);
          g.fillStyle='#2868c0'; g.fillRect(x-14,by-h,28,h);
          g.fillStyle='#5aa0e8'; g.fillRect(x-9,by-h+3,18,Math.max(1,h-3));
          g.fillStyle='#cfe8ff'; g.fillRect(x-4,by-h+6,8,Math.max(2,h-6));
          for(let s=0;s<4;s++){
            const sy=by-h+Math.round(h*s/4)+Math.round(Math.sin(p*26+s*1.8)*3);
            g.fillStyle='#8ec4f4'; g.fillRect(x-17,sy,3,7); g.fillRect(x+14,sy+3,3,7);
          }
          for(let i=0;i<10;i++){
            const a=0.25+(i/9)*2.65;
            const fl=qc*(0.55+((i*37)%10)/18);
            const dx=Math.cos(a)*60*fl, dy=-h-Math.sin(a)*36*fl+fl*fl*70;
            g.globalAlpha=Math.max(0,out*(1-fl*0.4));
            g.fillStyle=i%2?'#cfe8ff':'#8ec4f4';
            g.fillRect(x+Math.round(dx),by+Math.round(dy),4,4);
          }
        }
      }
    }

  } else if(kind==='wind'){
    /* 三道綠旋風弧由外向內收束(0~0.7)、葉片隨行；0.7 後向外爆散且葉片揚起；高潮段中心上升氣流 */
    for(const tg of tgts){
      const x=tg.x, y=tg.y-14;
      const rad=(p<0.7)?84-(84-18)*(p/0.7):18+qf*95;
      const al=(p<0.7)?0.45+p*0.5:out;
      for(let i=0;i<3;i++){
        const a0=p*16+i*2.094;
        g.globalAlpha=Math.max(0,al*(0.9-i*0.18));
        g.strokeStyle=(i===0)?'#c8f4b0':'#7ce87c'; g.lineWidth=4-i;
        g.beginPath(); g.ellipse(x,y,rad,rad*0.5,0,a0,a0+1.7); g.stroke();
        const hx=x+Math.cos(a0+1.7)*rad, hy=y+Math.sin(a0+1.7)*rad*0.5;
        g.fillStyle='#eaffd8'; g.fillRect(Math.round(hx)-2,Math.round(hy)-2,4,4);
      }
      for(let i=0;i<7;i++){
        const a=p*19+i*0.897, rr=rad*(0.8+(i%3)*0.18);
        const lx=x+Math.cos(a)*rr, ly=y+Math.sin(a)*rr*0.5-((p>0.7)?qf*40*(1+(i%3)):0);
        g.globalAlpha=Math.max(0,al*0.9);
        g.fillStyle=i%2?'#58c858':'#8fe88a';
        g.fillRect(Math.round(lx)-2,Math.round(ly)-1,5,3);
      }
      if(qc>0&&qf<1){
        for(let s=0;s<4;s++){
          const yy=y+34-((p*340+s*32)%76);
          g.globalAlpha=out*0.5; g.fillStyle='#b8f0a8';
          g.fillRect(x-14+s*9,Math.round(yy),2,15);
        }
      }
    }

  } else if(kind==='heal'){
    /* 柔光圈(鐘形強度)+金色光環擴散+金綠光點交替上升(亮點帶十字芒)；尾段頂部聚星 */
    const bell=Math.sin(p*Math.PI);
    for(const tg of tgts){
      const x=tg.x, y=tg.y;
      const rg=g.createRadialGradient(x,y-16,6,x,y-16,76);
      rg.addColorStop(0,`rgba(190,244,190,${(0.34*bell).toFixed(3)})`);
      rg.addColorStop(1,'rgba(190,244,190,0)');
      g.globalAlpha=1; g.fillStyle=rg; g.fillRect(x-80,y-96,160,160);
      const pr=Math.max(0,Math.min(1,(p-0.12)/0.55));
      if(pr>0&&pr<1){
        g.globalAlpha=(1-pr)*0.9; g.strokeStyle='#f0e088'; g.lineWidth=2;
        g.beginPath(); g.ellipse(x,y+26,10+pr*52,(10+pr*52)*0.3,0,0,6.3); g.stroke();
      }
      for(let i=0;i<12;i++){
        const cyc=(p*1.15+i*0.0833)%1;
        const mx=x+Math.round(Math.sin(p*14+i*2.4)*15)+((i%5)-2)*11;
        const my=y+28-Math.round(cyc*118);
        g.globalAlpha=Math.max(0,Math.min(1,bell*(1-cyc)*1.1));
        g.fillStyle=i%2?'#f0e088':'#96f0a8';
        g.fillRect(mx,my,3,3);
        if(i%4===0){ g.fillRect(mx-2,my+1,7,1); g.fillRect(mx+1,my-2,1,7); }
      }
      if(p>0.74){
        const sa=Math.sin(Math.min(1,(p-0.74)/0.26)*Math.PI);
        g.globalAlpha=sa; g.fillStyle='#fff8d8';
        g.fillRect(x-1,y-70,3,16); g.fillRect(x-8,y-63,17,3); g.fillRect(x-4,y-66,9,9);
      }
    }

  } else {
    /* 未知屬性：白色粒子環 */
    for(const tg of tgts){
      for(let i=0;i<10;i++){
        const a=R()*6.28, r=p*110*R();
        g.globalAlpha=Math.min(1,(1-p)*2); g.fillStyle='#fff';
        g.fillRect(tg.x+Math.cos(a)*r,tg.y-30+Math.sin(a)*r,5,5);
      }
    }
  }
  g.globalAlpha=1; g.lineWidth=1;
}
