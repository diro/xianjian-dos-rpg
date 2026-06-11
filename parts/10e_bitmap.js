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
