# 仙劍 DOS 懷舊版 — 第二幕擴充規格書（南下苗疆篇）

本文件是擴充契約，**與 SPEC.md 並讀**（格式規則、指令集、條件寫法完全沿用）。
目標：把現有結局（鎖妖塔 ch7→8 ending）改為「中盤轉折」，往後擴增南下苗疆的第二幕，
最終戰改為鬼陰山水底城的拜月教主真身，全破時間拉長到 60~90 分鐘。

## 章節重編（ch 0~7 不變；8 起為新內容）

| ch | 狀態 | 推進方式 |
|---|---|---|
| 7 | 鎖妖塔攻略（不變） | `evt_tower_top` **改寫結尾**：塔頂戰鬥改為「拜月分身」（enemy id 仍用 `baiyue`，劇情稱分身）→ 勝後救回靈兒（join+healall）→ 分身敗退放話「苗疆鬼陰山，恭候各位」→ 三人乘船南下 → `{t:'entry',map:'baihe'}` → ch=8。**此處不再 ending** |
| 8 | 白河村。村民傳言將軍塚鬧鬼、擋住南下官道。 | 將軍塚入口 trigger `evt_tomb_gate`（cond ch==8 進入劇情；ch>8 自由進出）。塚內二層攻頂 → 塚底 trigger `evt_tomb_boss`（cond ch==8）：將軍亡魂 BOSS 戰 → 得「將軍玉符」(item yufu) → ch=9 |
| 9 | 官道開通，可前往苗疆。 | 白河村南口 trigger `evt_go_miao`（ch>=9 放行，否則說官道被陰氣封住）→ 進苗疆時 auto `evt_anu_join`（cond ch==9 && f_anu==0）：阿奴登場解蠱救眾人 → **阿奴入隊**（join anu）→ ch=10 |
| 10 | 黑苗寨。聖姑指點：拜月教主真身在鬼陰山下水底城。 | 寨中 NPC `shenggu` → `evt_shenggu`（ch==10：劇情+healall+贈物 → ch=11；ch>10 簡短叮囑） |
| 11 | 鬼陰山開放。 | 苗疆北口 trigger `evt_go_guiyin`（ch>=11 放行）→ 鬼陰山(guiyin) 攻頂 → 山頂洞口 warp → 水底城(shuidi) → 城心 trigger `evt_final`（cond ch==11）：教徒前哨戰 ['bandit','bandit','bandit'] → 真身對話 → BOSS 戰 ['baiyue2'] → 大結局演出 → ch=12 → `{t:'ending', lines:[...]}` |
| 12 | 全破。 | — |

## 檔案分工（**全部用「修改/追加既有檔案」**，不可破壞既有內容）

| 檔案 | 工作 |
|---|---|
| `parts/03_data_maps.js` | **追加** 6 張新地圖至 MAPS；不可動既有地圖（除了允許：在 `baihe` 相關警示處不需動既有圖，新圖之間自行連通） |
| `parts/04_data_story.js` | **改寫** `evt_tower_top` 結尾段；**追加**新事件；**改寫** ending 字幕（移到 evt_final 內，舊 ending 行可沿用+擴充） |
| `parts/02_data_battle.js` | **追加** 新敵人/新角色 anu/新技能/新物品；**不改**既有平衡（前面 BOSS 已調過） |

## 新地圖清單（id 固定）

| id | 名稱 | 約略尺寸 | music | battlebg | encounter | 必備內容 |
|---|---|---|---|---|---|---|
| `baihe` | 白河村 | 32x24 | town | shore | 無 | 水鄉風（河+橋+木屋）、NPC `shop_bh`(inline shop)、`innkeep_bh`(inline 付費休息 30 文，仿 evt_suzinn 平時分支)、路人 2~3、北口→將軍塚入口 trigger `evt_tomb_gate`、南口 trigger `evt_go_miao` |
| `jiangjun1` | 將軍塚·上層 | 24x18 | tower | cave | rate .09: m_fire/m_wraith/zombie | 迷宮走廊、寶箱×2、樓梯→jiangjun2 |
| `jiangjun2` | 將軍塚·墓室 | 22x14 | boss | cave | rate .08: m_wraith/zombie | 寶箱×1、墓室中央 trigger `evt_tomb_boss`(cond ch==8)、回程樓梯 |
| `miaojiang` | 黑苗寨 | 32x24 | island | forest | 無 | 吊腳樓風（木屋+柵欄+花）、auto `evt_anu_join`(ch==9,f_anu==0)、NPC `shenggu` 聖姑→`evt_shenggu`、`shop_mj`(inline shop)、苗人路人 2~3（sprite 用 vill1/2/3/maid）、北口 trigger `evt_go_guiyin` |
| `guiyin` | 鬼陰山 | 28x26 | tower | forest | rate .09: m_shanxiao/m_shell/bandit | 山路曲折（山壁17/岩石9/樹1）、寶箱×2、山頂洞口 warp→shuidi |
| `shuidi` | 水底城 | 26x18 | boss | cave | rate .08: m_shui/m_fish | 幽藍水宮（水2/深水24/石柱23/橋7）、寶箱×1、城心 trigger `evt_final`(cond ch==11) |

寶箱內容從物品清單挑高階品（xianlu/jiuzhuan/tianxianyulu/fengwangmi）。寶箱旗標 `c_` 前綴續用（c_j1a 等）。

## 必備事件 ID（story agent 全部要定義；既有事件除 evt_tower_top 外不可改）

`evt_tomb_gate` `evt_tomb_boss` `evt_go_miao` `evt_anu_join` `evt_shenggu` `evt_go_guiyin` `evt_final`

劇情要求：
- 沿用人物口吻；阿奴：古靈精怪苗族少女，自稱「小阿奴」，喚月如「姊姊」、逍遙「呆子」。
- `evt_tower_top` 改寫規則：保留原本開頭與前哨戰；`battle ['baiyue']` 勝利分支改為——救靈兒(join linger, healall)→分身化霧敗退放話→簡短三人對話→`{t:'flag',k:'ch',v:8}`→乘船南下演出(fade/music)→`{t:'entry',map:'baihe'}`→抵達對話收尾。**刪除原 ending 指令**。
- `evt_anu_join`：眾人中蠱倒地→阿奴登場唱蠱歌解毒→鬥嘴→join anu→ch=10。要有 fade/sfx/wait 演出感。
- `evt_final`（重頭戲，25+ 指令）：水底城心、月光倒影；前哨戰 bandit×3（戰前 healall）→ 真身現身道出「逆天改命」妄念 → battle ['baiyue2']（不可逃，戰前不再 healall，考驗資源）→ 勝後四人各自一句收尾 + 靈兒身世點題 → ch=12 → ending 字幕 20~28 行（接續舊字幕風格：後記+製作名單梗+「-全劇終-」「感謝遊玩完整版」）。
- 全部新事件開頭都要處理重複觸發（if ch 分支）。

## 戰鬥資料（battle agent）

### 新角色（追加到 CHARS）
```
anu: { name:'阿奴', sprite:'anu', joinLv:11,
  growth:{ hp:[70,18], mp:[36,11], atk:[10,3], mag:[14,4], def:[7,2], spd:[14,3], luk:[12,2] },
  learn:[ {lv:1,skill:'fenggu'}, {lv:12,skill:'dieyu'}, {lv:13,skill:'wanyi'} ] }
```
（身法/吉運型蠱師：快、會心高、HP 偏低。數值可微調但保持此定位。）

### 新技能（追加到 SKILLS；id 固定）
- `fenggu` 蜂蠱：magic 單體，中威力低耗，fx:'wind'
- `dieyu` 蝶舞：heal 全體（target:'allies'），fx:'heal'
- `wanyi` 萬蟻蝕象：magic 全體，fx:'wind'
- `jianshen` 劍神：李逍遙 lv14 習得（learn 表追加 {lv:14,skill:'jianshen'}），phys 全體大威力，fx:'sword'
- `nutao` 怒濤劍：林月如 lv13 習得（learn 表追加），phys 單體大威力，fx:'sword'

### 新物品（追加到 ITEMS；id 固定）
- `xianlu` 仙露：HP+1200，450 文
- `jiuzhuan` 九轉還魂丹：復活並全滿（type:'revive', rate:1.0），800 文
- `yufu` 將軍玉符：key 道具（劇情）

商店進貨：`shop_bh`=['jinchuang','fengwangmi','huanshendan','huanhunxiang','xianlu']、
`shop_mj`=['fengwangmi','xianlu','huanshendan','jiuzhuan','tianxianyulu']

### 新敵人（追加到 ENEMIES；id 與 sprite 鍵固定，sprite 由引擎以點陣圖實作）

| id | 名稱 | sprite | 定位 |
|---|---|---|---|
| `m_fire` | 燐火 | m_fire | 將軍塚雜魚，magic 型 |
| `m_wraith` | 怨靈 | m_wraith | 將軍塚雜魚 |
| `m_general` | 將軍亡魂 | m_general | **BOSS**：ch8 末，三人 lv11~12 |
| `m_shanxiao` | 山魈 | m_shanxiao | 鬼陰山雜魚，phys 重擊 |
| `m_shell` | 石甲蠱 | m_shell | 鬼陰山雜魚，高防低速 |
| `m_gu` | 蠱蟲 | m_gu | 苗疆/鬼陰山雜魚，快 |
| `m_moth` | 毒蛾 | m_moth | 雜魚，magic 全體小傷害技 |
| `m_shui` | 水妖 | m_shui | 水底城雜魚 |
| `m_fish` | 魚妖 | m_fish | 水底城雜魚 |
| `baiyue2` | 拜月教主·真身 | baiyue2 | **最終 BOSS** |

### 平衡目標（用 SPEC.md 公式 + node 模擬 2000 次驗證，結論寫進檔案註解）

- 將軍塚雜魚：隊伍 lv10→12（約 10~12 場）；每場 exp 240~320、金 30~70。
- 將軍亡魂：三人 lv11、帶 3~4 補品 → 勝率 85% 上下、10~14 回合。技能要有威脅（全體陰氣+單體重擊）。
- 鬼陰山/水底城雜魚：四人 lv12→15（約 12~15 場）；每場 exp 400~600。
- 拜月教主真身（baiyue2）：四人 lv14~15、帶 4~6 補品 → 勝率 ~90%、12~16 回合；
  hp 估 4200~5000、技能三個（強單體/全體/偶發自療或蓄力大招擇二一），exp 2500、gold 1500。
- 經驗曲線沿用 `30(L-1)²+70(L-1)`。

## 驗收

每位 agent 改完自己的檔案必須 `node --check`，並執行 `/Users/diro/project/rpg-game/build.sh`
確認整體串接通過。不可改動規格未授權的區段。
