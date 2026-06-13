/* ============ 啟動 ============ */
window.PAL = {
  G, get BT(){return BT;}, startBattle, startEvent, warpTo,
  EVENTS:()=>EVENTS, MAPS:()=>MAPS, doSave, doLoad,
  tick:()=>{ update(); draw(); },                                            // 供測試/背景分頁手動推進
  pump:async n=>{ for(let i=0;i<n;i++){ update(); draw(); await Promise.resolve(); } },
  jumpChapter:c=>jumpChapter(c), CHAPTERS:()=>CHAPTERS,
};
buildTiles();
toTitle();
loop();

/* ============ 手機虛擬按鍵 / 螢幕工具列 ============ */
(function(){
  const $=id=>document.getElementById(id);
  const sendKey=(key,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}));
  // 虛擬按鍵：按下=keydown、放開=keyup（方向鍵需持續按住移動）
  document.querySelectorAll('.pad-btn').forEach(btn=>{
    const key=btn.dataset.key;
    let active=false;
    const press=e=>{ e.preventDefault(); if(active)return; active=true; btn.classList.add('held');
      ensureAudio(); sendKey(key,true);
      // 確認/取消/音樂類為瞬發，立即補 keyup（仍保留 held 視覺到放開）
      if(key==='z'||key==='x'||key==='m') sendKey(key,false);
    };
    const release=e=>{ if(e)e.preventDefault(); if(!active)return; active=false; btn.classList.remove('held');
      if(key.startsWith('Arrow')) sendKey(key,false);
    };
    btn.addEventListener('touchstart',press,{passive:false});
    btn.addEventListener('touchend',release,{passive:false});
    btn.addEventListener('touchcancel',release,{passive:false});
    btn.addEventListener('mousedown',press);
    btn.addEventListener('mouseup',release);
    btn.addEventListener('mouseleave',release);
  });
  // 工具列：視角切換
  const viewBtn=$('tb-view'), pad=$('pad'), padBtn=$('tb-pad');
  function syncView(){ viewBtn.textContent = PAL.G.iso ? '2.5D' : '2D'; }
  viewBtn.addEventListener('click',()=>{ ensureAudio(); PAL.G.iso=!PAL.G.iso; sfx('ok');
    toast(PAL.G.iso?'視角：斜45°（2.5D）':'視角：俯視（2D）'); syncView(); });
  $('tb-music').addEventListener('click',()=>{ ensureAudio(); toast(toggleMusic()?'♪ 音樂：開':'♪ 音樂：關'); });
  function setPad(on){ pad.classList.toggle('on',on); document.body.classList.toggle('pad-on',on); }
  padBtn.addEventListener('click',()=>setPad(!pad.classList.contains('on')));
  $('tb-cheat').addEventListener('click',()=>{ ensureAudio();
    if(PAL.G.cheat){ PAL.G.cheat=null; } else if(['title','explore','menu'].includes(PAL.G.mode)) openCheat(); });
  syncView();
  setInterval(syncView,500);
  // 觸控裝置預設顯示虛擬按鍵
  if(('ontouchstart' in window) || navigator.maxTouchPoints>0 || window.matchMedia('(pointer:coarse)').matches){
    setPad(true);
  }
  // 防止觸控時整頁捲動/縮放
  document.addEventListener('touchmove',e=>{ if(e.target.closest('#pad')) e.preventDefault(); },{passive:false});
})();
