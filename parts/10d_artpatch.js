/* ============ 美術補丁 v3：地表散景（仿原作的落花、泥斑、開花樹） ============ */
(function(){
  const _base = drawTileAt;
  const PCOL=['#e88a9a','#f0b0b8','#d87a6a','#e8a070'];
  drawTileAt = function(ctx,id,sx,sy,mx,my,t){
    _base(ctx,id,sx,sy,mx,my,t);
    const h=((mx*73856093)^(my*19349663))>>>0;
    if(id===0||id===8){
      if(h%6===0){                       // 落花落葉
        let r=h; const n=2+(h%3);
        for(let i=0;i<n;i++){ r=(r*1103515245+12345)>>>0;
          ctx.fillStyle=PCOL[r%4];
          ctx.fillRect(sx+((r>>4)%29), sy+((r>>9)%29), 3,2);
        }
      } else if(h%13===5){               // 泥土斑塊
        ctx.fillStyle='rgba(96,76,44,.38)';
        ctx.fillRect(sx+((h>>3)%14)+4, sy+((h>>7)%14)+6, 13,7);
        ctx.fillStyle='rgba(74,58,32,.38)';
        ctx.fillRect(sx+((h>>5)%14)+2, sy+((h>>9)%14)+9, 9,5);
      } else if(h%17===2){               // 雜草簇
        ctx.fillStyle='rgba(28,66,22,.5)';
        ctx.fillRect(sx+((h>>4)%24)+2, sy+((h>>8)%24)+2, 2,5);
        ctx.fillRect(sx+((h>>4)%24)+5, sy+((h>>8)%24)+4, 2,4);
      }
    }
    if(id===1&&h%5<2){                   // 開花樹（粉紅花簇灑在樹冠）
      let r=h^0x9e3779b9;
      for(let i=0;i<9;i++){ r=(r*1103515245+12345)>>>0;
        ctx.fillStyle=(r&1)?'#e88a9a':'#f0aeb8';
        ctx.fillRect(sx+2+((r>>4)%25), sy+1+((r>>9)%15), 3,3);
      }
    }
  };
})();
