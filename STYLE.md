# 仙劍 DOS 懷舊版 — 美術升級規範（v2）

目標：在保持 DOS/VGA 復古像素感的前提下，大幅提升精緻度與動態感。
所有檔案是「串接進同一個 `<script>`」的純 JS —— **頂層名稱不可互相衝突**、不可用 import/export、
`node --check` 必須通過。**不可呼叫 Date.now()/隨機數做動畫**——動畫一律用呼叫端傳入的 `t`（毫秒）；
靜態花紋用既有的 `srand(seed)`（10_tiles.js 已定義，後載入的檔案可直接用）。

## 共通美術方向

- 調色盤：VGA 風格、飽和但和諧。陰影偏紫褐、亮部偏暖。主線金色 `#c8a040`/`#f0d878`。
- **輪廓線**：角色與敵人加深色輪廓（`#16121a` 系），在地圖/戰鬥背景上更立體易讀。
- 像素單位：磚塊升級為 **2px 單位（16x16 格）**；敵人可用 3~4px 粗點陣但補輪廓與兩階陰影。
- 光影：每個磚塊要有受光面（左上亮）與陰影面（右下暗）；可用棋盤式 dithering 做漸層。
- 效能：磚塊**必須預渲染**進 tileCache（buildTiles 一次完成），不可逐幀程序繪製。
  drawPerson/ENEMY_DRAW 逐幀呼叫，單次呼叫保持純 fillRect 組合（<60 個矩形）。

## parts/10_tiles.js（磚塊）

必須保留的全域與簽名（引擎依賴）：
- `const TS = 32`、`const WALKABLE = new Set([0,3,5,6,7,8,10,11,16])`
- `function srand(seed)`（保持原實作）
- `const tileCache`、`function buildTiles()`
- `function drawTileAt(ctx,id,sx,sy,mx,my,t)` —— **新增 t 參數（毫秒）**：
  動畫磚（水2、深水24、蓮葉18、花8）預渲染 **3 個動畫幀**，以 `Math.floor(t/350)%3` 選幀；
  其他磚靜態。變化型（同磚不同花紋）依 `(mx*7+my*13)` 選取，草/路/沙/水/地板至少 3 變化型。

25 種磚的升級方向（id 與可走性不可改）：
0 草地（草叢簇、明暗斑塊）、1 樹（層次樹冠+受光+樹幹陰影，底部融入草地）、2 水（波光動畫+岸感）、
3 土路（碎石/腳印細節）、4 牆（磚縫立體、頂部高光）、5 木地板（木紋、釘點）、6 門口（門框+門檻陰影）、
7 橋（木板+欄杆影）、8 花（2幀搖曳、多色小花）、9 岩石（立體高光+草影）、10 沙地（波紋）、
11 紅毯（織紋+金邊回紋）、12 桌（木紋+茶壺/碗等小物隨變化型）、13 椅、14 床（枕+被褥摺痕）、
15 櫃台（酒罈/算盤小物）、16 樓梯（立體階差）、17 山壁（裂縫+苔點）、18 蓮葉（水波動畫+荷花）、
19 屋頂（青瓦弧形瓦當）、20 窗（木格窗+紙）、21 柵欄、22 井（石圈+轆轤）、23 石柱（紅漆金箍）、
24 深水（暗色波光動畫）。

## parts/10b_sprites.js（人物精靈＋頭像）

必須保留的全域與簽名：
- `const SPRITE_PAL`（**所有現有鍵都要在**：xiaoyao linger yueru aunt jiujian grandma lintiannan
  innkeep shop guard vill1 vill2 vill3 kid maid bandit baiyue；`small`/`longhair` 旗標沿用）
- `function drawPerson(g,x,y,dir,frame,key)` —— x,y 為磚左上角像素；精靈 24x32 錨在 (x+4,y-8)；
  含腳下橢圓陰影。**frame 升級為 0..3 四幀走路循環**（0/2 站立、1 左腳前+左臂擺、3 右腳前+右臂擺）。
  dir: up/down/left/right。加深色輪廓、髮型個性化（靈兒長直髮+髮帶、月如高馬尾、姥姥髮髻、
  酒劍仙白髮鬍、小孩雙丸子頭）、衣著兩階陰影。
- `function drawChest(g,x,y,open)` —— 升級：金屬包角、鎖扣、開啟時內部金光。
- `function drawPortrait(g,x,y,key)` —— **對話頭像，80x80 像素半身像**，畫在 (x,y) 起的區域，
  2px 像素單位（40x40 格）。含肩部衣著、臉部（眼眉口）、髮型、配飾，背景透明。
  需要的 key：xiaoyao linger yueru jiujian grandma aunt lintiannan baiyue innkeep shop guard maid kid
  vill1 vill2 vill3 bandit；未知 key 用 vill1 畫法。人物要有個性：逍遙劍眉星目束髮帶、靈兒溫柔垂眸、
  月如鳳眼高馬尾、酒劍仙醉態白鬚帶酒葫蘆、姥姥威嚴皺紋、嬸嬸和藹頭巾。

## parts/10c_enemies.js（敵人＋戰鬥背景＋法術特效）

必須保留的全域與簽名：
- `const ENEMY_DRAW`，鍵：wolf bat snake wood zombie spider thunder shuimo bandit yueru_e baiyue。
  簽名 `(g,cx,cy,t)`，cx,cy 為敵人中心點。雜魚約 90~110px 寬、BOSS（shuimo/baiyue）140~170px。
  全部加輪廓與兩階陰影；每隻要有 **以 t 驅動的呼吸/特徵動畫**（狼尾擺、蝙蝠拍翅、蛇吐信、
  殭屍歪頭、蜘蛛腳動、雷怪電弧、水魔獸水花環繞、拜月教主月輪光環+紫氣）。
  人形敵（bandit/yueru_e/baiyue）可呼叫 drawPerson 放大，但要疊加專屬細節（武器、法器、披風）。
- `function drawBattleBG(g,kind,t)`，kind：forest shore hall arena tower cave＋未知預設。
  升級為多層景深＋動態元素：forest（層疊樹影+光斑搖曳）、shore（動畫波浪+月光水面）、
  hall（紅柱燈籠+燭光閃爍）、arena（看台布旗+「比武招親」橫幅）、tower（符文微光+紫霧流動）。
  畫滿 640x400（底部 100px 會被面板蓋住，不必精雕）。
- `function drawSpellFx(g,kind,targets,p)` —— p 為 0..1 進度，targets=[{x,y}]（敵人中心或我方面板位置）。
  各屬性專屬演出：
  sword=三道交叉白藍劍光劃過+殘影；fire=從目標腳下竄升的火舌+餘燼飄散；
  thunder=天頂落下分岔閃電+白閃+殘光；water=水柱湧起+水珠四濺+藍波紋；
  wind=綠色旋風弧線環繞收束；heal=金綠光點上升+柔光圈。
  進度曲線：0~0.2 蓄勢、0.2~0.7 高潮、0.7~1 消散。用 p 推導隨機種子（srand(Math.floor(p*40)+k)）。

## 驗收

寫完先 `node --check` 自己的檔案，再執行 `/Users/diro/project/rpg-game/build.sh`
確認串接後整體語法通過（會抓到跨檔案 const 重名）。不可改動其他檔案。
