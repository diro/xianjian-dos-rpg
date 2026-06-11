/* ============ 啟動 ============ */
window.PAL = {
  G, get BT(){return BT;}, startBattle, startEvent, warpTo,
  EVENTS:()=>EVENTS, MAPS:()=>MAPS, doSave, doLoad,
  tick:()=>{ update(); draw(); },                                            // 供測試/背景分頁手動推進
  pump:async n=>{ for(let i=0;i<n;i++){ update(); draw(); await Promise.resolve(); } },
};
buildTiles();
toTitle();
loop();
