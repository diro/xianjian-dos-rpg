# 仙劍奇俠傳 DOS 懷舊版 — 資料規格書（契約文件）

本遊戲為單一 HTML 檔案的 DOS 風格 RPG，致敬《仙劍奇俠傳》(1995)。
最終由多個 part 檔案串接而成。**所有資料檔必須嚴格遵守本規格**，否則引擎無法運作。

## 共通規則

- 純 JavaScript（非 module，**禁止** import/export/require），只能是 `const 全域名 = {...}` 宣告。
- 所有遊戲文字使用**繁體中文**。
- 座標單位為「磚塊格」，`tiles[y][x]`，左上角為 (0,0)。
- 方向 `dir` ∈ `'up' | 'down' | 'left' | 'right'`。
- 條件 `cond` 格式：`[{k:'旗標名', op:'==', v:數字}, ...]`（全部成立才通過）。
  op ∈ `==`, `!=`, `>`, `<`, `>=`, `<=`。旗標未設定時值為 0。`cond` 省略 = 永遠成立。
- 旗標命名：主線進度旗標固定為 `ch`（0~8，見下）；劇情自由旗標以 `f_` 開頭；寶箱旗標以 `c_` 開頭。
- 寫完檔案後**必須**執行 `node --check <檔案>` 確認語法正確。

## 檔案分工

| 檔案 | 負責內容 | 定義的全域變數 |
|---|---|---|
| `parts/02_data_battle.js` | 角色/技能/物品/敵人/初始資源 | `CHARS`, `SKILLS`, `ITEMS`, `ENEMIES`, `INIT` |
| `parts/03_data_maps.js` | 所有地圖、NPC 擺位、觸發點 | `MAPS`, `START` |
| `parts/04_data_story.js` | 主線劇情事件腳本 | `EVENTS` |

## 章節進度 `ch` 的語意（所有檔案必須對齊）

| ch | 狀態 | 推進方式 |
|---|---|---|
| 0 | 開場。李逍遙在余杭鎮客棧打工，嬸嬸（李大娘）臥病在床（inn2 床上）。 | inn1 自動事件 `evt_intro`（cond: ch==0 且 f_intro==0）演出後設 f_intro=1；與酒劍仙對話 `evt_jiujian` → 得知仙靈島靈藥、學會「御劍術」→ ch=1 |
| 1 | 受託前往仙靈島求藥。 | 余杭碼頭 trigger `evt_go_island` → 乘船演出 → warp 仙靈島 → ch=2 |
| 2 | 仙靈島探索中（有遇敵）。 | 湖畔橋頭 trigger `evt_lake`（cond ch==2）：遇趙靈兒 → 姥姥出現 → 事件中 warp 水月宮 → ch=3 並繼續演出 |
| 3 | 水月宮劇情：姥姥贈「靈藥」、靈兒入隊、水魔獸來襲（BOSS 戰）。 | `evt_lake` 後半完成 → ch=4，提示回島上碼頭 |
| 4 | 帶靈藥返回余杭。 | 島上碼頭 `evt_return`（ch>=4 時可乘船回余杭）；回到 inn1 自動事件 `evt_aunt_cured`（cond ch==4 且 f_cure==0）：餵藥、嬸嬸痊癒 → ch=5, f_cure=1 |
| 5 | 可前往蘇州（余杭東門 `evt_go_suzhou`）。林家堡比武招親開放。 | 林家堡與林天南對話 `evt_bibu` → 單挑林月如（solo 戰）→ 勝 → 月如入隊 → ch=6 |
| 6 | 回蘇州客棧休息。 | 客棧老闆 `evt_suzinn`：ch==6 時觸發夜襲劇情（拜月教徒擄走靈兒、靈兒離隊）→ ch=7；蘇州南門 `evt_go_tower` 開放 |
| 7 | 鎖妖塔攻略（tower1→2→3，有遇敵）。 | 塔頂 trigger `evt_tower_top`（cond ch==7）：拜月教徒前哨戰 → 拜月教主 BOSS 戰 → 救回靈兒（重新入隊）→ ch=8 → 結局 `{t:'ending'}` |
| 8 | 結局後（回到標題）。 | — |

## 磚塊 ID 與可走性

| ID | 名稱 | 可走 | | ID | 名稱 | 可走 |
|---|---|---|---|---|---|---|
| 0 | 草地 | ✓ | | 13 | 椅子 | ✗ |
| 1 | 樹 | ✗ | | 14 | 床 | ✗ |
| 2 | 水 | ✗ | | 15 | 櫃台 | ✗ |
| 3 | 土路 | ✓ | | 16 | 樓梯 | ✓ |
| 4 | 牆 | ✗ | | 17 | 山壁 | ✗ |
| 5 | 木地板 | ✓ | | 18 | 蓮葉 | ✗ |
| 6 | 門口 | ✓ | | 19 | 屋頂 | ✗ |
| 7 | 橋 | ✓ | | 20 | 窗 | ✗ |
| 8 | 花 | ✓ | | 21 | 柵欄 | ✗ |
| 9 | 岩石 | ✗ | | 22 | 井 | ✗ |
| 10 | 沙地 | ✓ | | 23 | 石柱 | ✗ |
| 11 | 紅毯 | ✓ | | 24 | 深水 | ✗ |

可走集合 = `{0,3,5,6,7,8,10,11,16}`。

## 地圖格式（data_maps.js）

```js
const MAPS = {
  地圖id: {
    name: '顯示名稱',
    music: '音樂id',           // 見音樂註冊表
    battlebg: 'forest',        // 戰鬥背景: forest|shore|hall|cave|arena|tower
    encounter: null,           // 或 {rate:0.07, groups:[['wolf'],['bat','wolf'],...]} 每步遇敵機率
    w: 36, h: 26,
    entry: {x:18, y:24, dir:'up'},   // 預設入口（劇情 warpentry 用），必填且必須可走
    tiles: [ /* h 列，每列恰好 w 個整數 */ ],
    npcs: [
      {id:'唯一id', name:'顯示名', sprite:'sprite鍵', x:5, y:4, dir:'down',
       cond:[{k:'ch',op:'==',v:0}],        // 可省略
       event:'evt_jiujian'}                 // 或 inline: ev:[{t:'say',...},...]
    ],
    triggers: [
      {x:10, y:25, event:'evt_go_island'},          // 踩上觸發
      {x:3, y:0, warp:{map:'inn2', x:3, y:8, dir:'down'}},  // 純傳送捷徑寫法
      {x:5, y:5, cond:[...], ev:[...]}               // 也支援 cond 與 inline ev
    ],
    auto: [ {cond:[{k:'ch',op:'==',v:0},{k:'f_intro',op:'==',v:0}], event:'evt_intro'} ]  // 進圖自動觸發（可省略）
  }
}
const START = {map:'inn1', x:10, y:8, dir:'down'};   // 新遊戲起點（可走格）
```

規則：
- NPC 與 trigger 必須在地圖範圍內；NPC 站位必須是可走磚（引擎將其視為障礙物）。
- trigger 必須放在可走磚上，且不要與 NPC 重疊。
- 同一 id 的 NPC 可以有多筆（不同 cond 對應不同章節台詞），引擎取第一筆符合者。
- 路人甲乙的閒聊台詞由地圖檔以 inline `ev` 自行撰寫（1~2 句即可，要有仙劍味）。
- 門口磚(6)上放 warp trigger 進出建築。樓梯磚(16)放樓層 warp。
- 地圖之間的「純導航傳送」（門、樓梯、城門兩端座標）全部由地圖檔負責，兩端座標自行對好，落點必須可走。

## 必備地圖清單（id 固定，不可改名）

| id | 名稱 | 約略尺寸 | music | battlebg | encounter | 必備內容 |
|---|---|---|---|---|---|---|
| `inn1` | 余杭鎮·客棧一樓 | 20x14 | town | hall | 無 | NPC `jiujian`酒劍仙(cond ch==0)、桌椅櫃台、門→yuhang、樓梯→inn2、auto: evt_intro(ch==0,f_intro==0)、auto: evt_aunt_cured(ch==4,f_cure==0) |
| `inn2` | 客棧二樓 | 20x10 | town | hall | 無 | NPC `aunt` 李大娘(臥床旁,event evt_aunt_sick)、李逍遙的床邊 trigger(inline ev: 選擇是否休息→{t:'rest'}) 、樓梯→inn1 |
| `yuhang` | 余杭鎮 | 36x26 | town | forest | 無 | NPC `shop_yh`雜貨鋪老闆(inline shop)、路人3~4個、`kid`、井；西側碼頭 trigger→`evt_go_island`；東門 trigger→`evt_go_suzhou`；客棧門→inn1 |
| `island` | 仙靈島 | 32x26 | island | forest | rate 0.07: wolf/bat/snake 組合 | 南端碼頭 trigger→`evt_return`；中北部湖、橋頭 trigger→`evt_lake`(cond ch==2)；水月宮入口門→palace |
| `palace` | 水月宮 | 22x14 | island | hall | 無 | NPC `grandma`姥姥(cond ch>=4, inline 閒聊)、`maid`侍女、靈兒房床；門→island |
| `suzhou` | 蘇州城 | 36x26 | town2 | forest | 無 | NPC `shop_sz`藥鋪老闆(inline shop)、路人3~4個、北側林家堡門口 NPC `guard`→`evt_linbao_gate`、客棧門→suzinn、南門 trigger→`evt_go_tower`、西門 trigger→回 yuhang(純warp或inline說明) |
| `suzinn` | 蘇州·悅來客棧 | 16x10 | town2 | hall | 無 | NPC `innkeep`老闆→`evt_suzinn`、床數張、門→suzhou |
| `linbao` | 林家堡·演武廳 | 24x14 | town2 | arena | 無 | NPC `lintiannan`林天南→`evt_bibu`、`yueru_npc`林月如(cond ch==5)、護衛/家丁數名 |
| `tower1` | 鎖妖塔·一層 | 24x18 | tower | tower | rate 0.09: zombie/bat/spider | 入口(連 suzhou 由 evt_go_tower warp 進來)、樓梯→tower2、寶箱2個 |
| `tower2` | 鎖妖塔·二層 | 24x18 | tower | tower | rate 0.09: spider/thunder/bandit | 樓梯→tower1 / tower3、寶箱2個 |
| `tower3` | 鎖妖塔·頂層 | 22x14 | boss | tower | 無 | 中央 trigger→`evt_tower_top`(cond ch==7)、寶箱1個 |

寶箱寫法（地圖檔自行 inline，旗標 `c_` 開頭）：
```js
{id:'chest_t1a', name:'寶箱', sprite:'chest', x:5, y:5, cond:[{k:'c_t1a',op:'==',v:0}],
 ev:[{t:'sfx',id:'ok'},{t:'give',item:'jinchuang',n:2},{t:'flag',k:'c_t1a',v:1}]},
{id:'chest_t1a_o', name:'寶箱', sprite:'chestopen', x:5, y:5, cond:[{k:'c_t1a',op:'==',v:1}]}
```

## Sprite 鍵註冊表（引擎已實作，不可用其他鍵）

人物：`xiaoyao` `linger` `yueru` `aunt` `jiujian` `grandma` `lintiannan` `innkeep` `shop` `guard` `vill1` `vill2` `vill3` `kid` `maid` `bandit`
物件：`chest` `chestopen`

## 音樂 id 註冊表

`title` `town` `town2` `island` `battle` `boss` `tower` `sad` `ending`

## 事件指令集（data_story.js 的 EVENTS 使用；inline ev 同樣適用）

```js
const EVENTS = { evt_xxx: [ /* 指令依序執行 */ ], ... };
```

| 指令 | 說明 |
|---|---|
| `{t:'say', who:'李逍遙', text:'...'}` | 對話。who 為顯示名（''=旁白）。單句 ≤60 字，引擎自動換行 |
| `{t:'choice', q:'要休息嗎？', opts:[{txt:'好', then:[...]},{txt:'不了', then:[...]}]}` | 選項分支，q 可省略 |
| `{t:'if', k:'ch', op:'==', v:3, then:[...], else:[...]}` | 旗標分支，else 可省略 |
| `{t:'flag', k:'ch', v:3}` / `{t:'addflag', k:'f_x', v:1}` | 設定 / 累加旗標 |
| `{t:'give', item:'jinchuang', n:2}` | 獲得物品（引擎自動顯示訊息） |
| `{t:'take', item:'lingyao', n:1}` | 失去物品 |
| `{t:'gold', n:300}` | 獲得金錢（可負） |
| `{t:'join', who:'linger'}` / `{t:'leave', who:'linger'}` | 入隊 / 離隊（who 為 CHARS 鍵） |
| `{t:'healall'}` | 全隊回滿 |
| `{t:'learn', who:'xiaoyao', skill:'yujian'}` | 學會技能（自動顯示訊息） |
| `{t:'battle', group:['shuimo'], win:[...], lose:[...], solo:'xiaoyao'}` | 戰鬥。group ≤3；win 執行完繼續後續指令；lose 省略=全滅 Game Over；solo 可省略（限單人出戰）。事件戰鬥一律不可逃跑 |
| `{t:'stop'}` | 立即結束本事件（用於 lose 分支後不繼續） |
| `{t:'warp', map:'island', x:5, y:20, dir:'up'}` | 傳送（事件繼續執行） |
| `{t:'entry', map:'island'}` | 傳送到該圖 entry 點（**劇情跨圖一律用這個**，避免座標耦合） |
| `{t:'npcmove', id:'grandma', path:'UULD'}` | NPC 走格（U上D下L左R右），NPC 不存在則略過 |
| `{t:'face', id:'grandma', dir:'left'}` | NPC 轉向（id:'player' 可轉主角） |
| `{t:'hidenpc', id:'grandma'}` / `{t:'shownpc', id:'grandma'}` | 暫時隱藏/顯示 NPC（換圖即重置；永久消失請用 cond+旗標） |
| `{t:'wait', ms:600}` | 停頓 |
| `{t:'music', id:'sad'}` / `{t:'sfx', id:'hit'}` | 換 BGM / 音效（sfx id: cur ok cancel hit magic heal lvup gold door） |
| `{t:'fade'}` | 黑屏淡出淡入 |
| `{t:'shake'}` | 畫面震動 |
| `{t:'shop', items:['jinchuang','huanshendan']}` | 開商店（價格取 ITEMS.price） |
| `{t:'rest'}` | 客棧休息演出＋全隊回滿 |
| `{t:'ending', lines:['...','...']}` | 結局捲動字幕後回標題（lines 為字幕行陣列，空字串=空行） |

## 必備事件 ID（data_story.js 必須全部定義）

`evt_intro` `evt_jiujian` `evt_aunt_sick` `evt_go_island` `evt_lake` `evt_return`
`evt_aunt_cured` `evt_go_suzhou` `evt_linbao_gate` `evt_bibu` `evt_suzinn` `evt_go_tower` `evt_tower_top`

劇情要求：
- 忠於仙劍奇俠傳第一章氛圍與人物口吻（李逍遙油嘴滑舌但重情義、趙靈兒溫柔天真、林月如刁蠻直率、酒劍仙瘋癲高人、姥姥威嚴）。對白可自行創作但要有原作味道，適度引用名場面（蘇州城比武招親、十年之約可不提、「既不回頭，何必不忘」這類詩句可少量點綴）。
- `evt_go_island`：用 if 分支——ch==1 演出乘船→`{t:'entry',map:'island'}`→ch=2；ch>=4 給選項再訪仙靈島（練功）；其他章節說「現在不是出海的時候」。
- `evt_lake`（重頭戲，可長）：ch==2 湖畔遇靈兒沐浴→姥姥現身誤會→fade→`{t:'entry',map:'palace'}`→ch=3→姥姥贈靈藥(give lingyao)→靈兒入隊(join linger)→水魔獸襲擊(battle shuimo, 不可逃)→勝後姥姥囑託→ch=4→提示回碼頭。
- `evt_return`：ch>=4 選擇乘船回余杭→`{t:'entry',map:'yuhang'}`；ch<4 說還沒找到靈藥。
- `evt_aunt_cured`：演出餵藥（take lingyao）、嬸嬸痊癒、感人對話、ch=5、提示可前往蘇州。
- `evt_bibu`：ch==5 確認比武→solo xiaoyao 對 yueru_e；lose:[安慰對話, healall, stop]（可再挑戰）；win→月如不服又佩服→join yueru→ch=6→林天南趕人→提示回蘇州客棧。ch>=6 林天南閒聊。
- `evt_suzinn`：ch==6 → 休息演出→music sad→夜半拜月教徒擄走靈兒(leave linger)→月如李逍遙誓言救人→ch=7→提示南門鎖妖塔。其他章節→普通付費休息（choice 50文 → gold -50 → rest）。
- `evt_tower_top`：前哨戰 battle ['bandit','bandit'] → 拜月教主現身對話 → battle ['baiyue'] → 救回靈兒(join linger, healall) → 三人對話收尾 → ch=8 → `{t:'ending', lines:[...]}`（字幕 15~25 行：劇情後記＋製作名單風格，最後「-劇終-」「感謝遊玩」）。
- Game Over 由引擎處理，事件不用管。

## 戰鬥資料格式（data_battle.js）

```js
const CHARS = {
  xiaoyao: { name:'李逍遙', sprite:'xiaoyao', joinLv:1,
    growth:{hp:[基礎,每級+], mp:[..], atk:[..], mag:[..], def:[..], spd:[..], luk:[..]},
    learn:[{lv:6,skill:'jianqi'},{lv:10,skill:'wanjian'}] },   // 御劍術由劇情 learn 給
  linger: { ..., joinLv:4, learn:[...] },   // 入隊時自帶 shuizhou、wuqi
  yueru:  { ..., joinLv:6, learn:[...] }
};
// 入隊即會的技能用 learn:[{lv:1,skill:'xxx'}] 表示（引擎在入隊時結算 lv<=joinLv 的技能）
const SKILLS = {
  skillId: {name:'御劍術', mp:10, kind:'magic',   // kind: 'phys'|'magic'|'heal'
            target:'one',                          // 'one'|'all'|'ally'|'allies'
            power:30, coef:1.2,                    // 見傷害公式
            fx:'sword',                            // fx: sword|fire|thunder|water|wind|heal
            desc:'御使飛劍攻擊單體敵人'}
};
const ITEMS = {
  itemId: {name:'金創藥', type:'heal', hp:250, price:80, desc:'...'}
  // type: 'heal'(hp欄) | 'mp'(mp欄) | 'both'(hp+mp) | 'revive'(rate:0.5=復活回50%) | 'key'(不可用/不可賣)
};
const ENEMIES = {
  enemyId: {name:'野狼', sprite:'wolf', hp:60, atk:16, mag:0, def:6, spd:12, luk:5,
            exp:18, gold:15, boss:false,
            skills:[{name:'撕咬', mp:0, kind:'phys', power:10, coef:1, fx:'sword', target:'one', rate:0.3}],
            drop:{item:'shuerguo', rate:0.2} }   // drop 可省略
};
const INIT = { party:['xiaoyao'], gold:100, items:{shuerguo:3, jinchuang:1} };
```

### 引擎傷害/成長公式（平衡計算依據）

- 普攻傷害 = `(atk*2 − def) × 0.85~1.15`，最低 1。爆擊率 = `luk×0.5%`，爆擊 ×2。
- phys 技能 = `(atk*2 − def + power) × coef × 變動`。
- magic 技能 = `(mag*2 + power − def×0.7) × coef × 變動`。
- heal = `mag×coef + power`。
- 防禦指令：受傷減半。角色屬性 = `基礎 + 每級×(等級−1)`。
- 升級經驗：到達等級 L 所需**累積**經驗 = `30×(L−1)² + 70×(L−1)`。戰勝每名隊員獲得全額 exp。

### 平衡目標（必須據此調整數值）

- 李逍遙 lv1 在仙靈島打 1~2 隻野狼/蝙蝠每場約 2~4 回合，約 8~10 場到 lv4。
- 水魔獸（boss）：李逍遙 lv4 + 靈兒 lv4 約 6~10 回合內可勝，會輸給完全不補血的玩家。
- 林月如（yueru_e，比武）：李逍遙 lv5~6 單挑，五五波，輸了可重來。
- 鎖妖塔雜魚讓隊伍從 lv6 練到 lv9~10（約 12~15 場）。
- 拜月教主：三人 lv10~12，10 回合左右，需要補血道具/五氣朝元。
- 金錢：雜魚 10~40 文/場；商店價格見 ITEMS 建議。

### 必備 ID（不可改名、不可缺漏）

角色：`xiaoyao` `linger` `yueru`
技能：`yujian`御劍術(劇情學) `jianqi`劍氣縱橫(逍遙lv6) `wanjian`萬劍訣(逍遙lv10,全體)
　　　`shuizhou`水咒(靈兒lv1) `wuqi`五氣朝元(靈兒lv1,治療) `leizhou`雷咒(靈兒lv5) `fengzhou`風咒(靈兒lv8,全體) `shuilong`水龍吟(靈兒lv12,全體)
　　　`jianwu`劍舞(月如lv1) `xuanfeng`旋風掃葉腿(月如lv9,全體)
物品：`shuerguo`鼠兒果(HP80,30文) `jinchuang`金創藥(HP250,80文) `fengwangmi`蜂王蜜(HP700,300文)
　　　`huanshendan`還神丹(MP120,150文) `tianxianyulu`天仙玉露(HP/MP全滿,800文) `huanhunxiang`還魂香(復活50%,300文) `lingyao`靈藥(key,劇情)
敵人：`wolf`野狼 `bat`蝙蝠精 `snake`蛇妖 `wood`木妖 `zombie`殭屍 `spider`蜘蛛精 `thunder`雷怪 `bandit`拜月教徒 `shuimo`水魔獸(boss) `yueru_e`林月如(boss) `baiyue`拜月教主(boss)

敵人 sprite 鍵與敵人 id 同名（引擎已為上述每個 id 實作戰鬥圖），`yueru_e` 與 `baiyue` 為人形。

商店進貨（地圖檔撰寫 shop ev 時使用）：
- 余杭 shop_yh：`['shuerguo','jinchuang','huanshendan','huanhunxiang']`
- 蘇州 shop_sz：`['jinchuang','fengwangmi','huanshendan','huanhunxiang','tianxianyulu']`
