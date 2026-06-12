# 仙劍 DOS 懷舊版 — 完整版擴充規格書（第二幕～終幕）

與 SPEC.md 並讀（格式/指令集/條件完全沿用）。本擴充把現有結局改為中盤轉折，
依原作章節脈絡補完後續全部關卡（對白與地圖皆原創，僅沿用公開的故事梗概）。
全破時間目標 90~150 分鐘。

## 總覽：章節重編（ch0~7 不變）

| ch | 章名 | 內容（地點） | 推進 |
|---|---|---|---|
| 7 | 鎖妖塔(既有) | `evt_tower_top` **改寫結尾**：塔頂 BOSS 改稱「拜月分身」→救回靈兒(join linger,healall)→分身敗退→南下 `{t:'entry',map:'baihe'}` → ch=8。**刪除 ending** |
| 8 | 白河寒秋 | 白河村 baihe、黑水鎮 heishui、將軍塚 jiangjun1/2 | 塚底 `evt_tomb_boss`(ch==8)：BOSS 赤鬼王 chiguiwang → ch=9 |
| 9 | 鬼陰驚變 | 鬼陰山 guiyin、鬼陰洞 guiyindong | 洞底 `evt_guiyin_boss`(ch==9)：BOSS 石長老 shizhanglao → 戰後**靈兒被石長老殘黨擄走**(leave linger) → ch=10 |
| 10 | 揚州擒賊 | 揚州城 yangzhou | 城內 `evt_feizei`(ch==10)：女飛賊事件+BOSS feizei → 得線索（拜月餘黨往蛤蟆山）→ ch=11 |
| 11 | 蛤蟆鬼母 | 蛤蟆山蟾蜍洞 hama | 進洞 auto `evt_anu_join`(ch==11,f_anu==0)：**阿奴加入**(join anu)；洞底 `evt_hama_boss`(ch==11)：BOSS 金蟾鬼母 jinchan → ch=12 |
| 12 | 京城蝶舞 | 京城 jingcheng、黑蜘蛛森林 spiderwood | 森林深處 `evt_spider_boss`(ch==12)：BOSS 毒娘子 duniang（前哨 spider×2）→ 得知靈兒被押往南詔 → ch=13 |
| 13 | 靈山尋藥 | 聖姑家+靈山 lingshan、大理城 dali、火麒麟洞 qilin | 聖姑 NPC `shenggu`→`evt_shenggu`(ch==13 劇情+healall→指點大理)；麒麟洞底 `evt_qilin_boss`(ch==13 後段)：BOSS 火麒麟 huoqilin → 得「麒麟角」(item qilinjiao) → ch=14 |
| 14 | 南詔水城 | 南詔城 nanzhao、水底迷宮 shuimi | 南詔王宮入口 trigger → 水底迷宮 → 迷宮底 trigger warp → 地下宮殿；`evt_go_digong`(ch==14) → ch=15 |
| 15 | 最終宿命 | 地下宮殿 digong | 宮心 `evt_final`(ch==15)：巫王樹妖 wuwang 戰 → 水魔獸 shuimo 再戰 → 救回靈兒(join linger,healall) → **拜月教主真身 baiyue2** → 大結局 ending → ch=16 |
| 16 | 全破 | — | — |

## 檔案分工（追加/修改既有檔案，不可破壞既有內容）

| 檔案 | 負責 agent | 工作 |
|---|---|---|
| `parts/03_data_maps.js` | maps-A | 追加 8 張：baihe heishui jiangjun1 jiangjun2 guiyin guiyindong yangzhou hama |
| `parts/03b_data_maps2.js` | maps-B | **新檔**，`Object.assign(MAPS,{...})` 追加 8 張：jingcheng spiderwood lingshan dali qilin nanzhao shuimi digong |
| `parts/04_data_story.js` | story | 改寫 evt_tower_top 結尾；追加全部新事件；ending 移到 evt_final |
| `parts/02_data_battle.js` | battle | 追加新敵人/anu/新技能/新物品 |

maps-B 注意：03b 在 03 之後載入，開頭寫 `Object.assign(MAPS, { ...8張圖... });`，
node --check 通過即可（MAPS 已於 03 定義）。

## 新地圖清單

| id | 名稱 | 尺寸約 | music | battlebg | encounter（rate .08~.10） | 必備 |
|---|---|---|---|---|---|---|
| baihe | 白河村 | 30x22 | town | shore | 無 | 水鄉（河+橋+木屋）；`shop_bh` 商店、`innkeep_bh` 付費休息(30文)、路人；北口→jiangjun1 入口 trigger `evt_tomb_gate`；東口→heishui 純warp；南口 trigger `evt_go_guiyin`(ch>=9 放行) |
| heishui | 黑水鎮 | 26x20 | town2 | forest | 無 | 陰沉小鎮；`shop_hs` 商店、路人台詞暗示拜月教滲透；西口回 baihe |
| jiangjun1 | 將軍塚·墓道 | 24x18 | tower | cave | m2/m19/zombie | 迷宮+寶箱×2、樓梯→jiangjun2 |
| jiangjun2 | 將軍塚·墓室 | 22x14 | boss | cave | m19/zombie | 寶箱×1、中央 `evt_tomb_boss`(ch==8) |
| guiyin | 鬼陰山 | 28x24 | tower | forest | m13/m16/bandit | 山路（山壁/岩石/樹）、寶箱×2、山頂洞口→guiyindong |
| guiyindong | 鬼陰洞 | 24x16 | boss | cave | m7/m13 | 寶箱×1、洞底 `evt_guiyin_boss`(ch==9) |
| yangzhou | 揚州城 | 32x24 | town2 | hall | 無 | 繁華大城；`shop_yz` 商店、`innkeep_yz` 休息(50文)、城中廣場 trigger `evt_feizei`(ch==10)、路人；南口 trigger `evt_go_hama`(ch>=11) |
| hama | 蛤蟆山蟾蜍洞 | 26x20 | tower | cave | m14/m18/m6 | auto `evt_anu_join`(ch==11,f_anu==0)、寶箱×2、洞底 `evt_hama_boss`(ch==11)、出口 trigger `evt_go_jing`(ch>=12) |
| jingcheng | 京城 | 34x26 | town | hall | 無 | 皇城氣派（紅毯/石柱/屋頂）；`shop_jc` 商店、`innkeep_jc` 休息(80文)、路人；東口 trigger→spiderwood |
| spiderwood | 黑蜘蛛森林 | 28x24 | tower | forest | spider/m9/m10 | 密林迷宮、寶箱×2、深處 `evt_spider_boss`(ch==12) |
| lingshan | 聖姑家·靈山 | 26x20 | island | forest | m3/m12 | 仙氣山林+小屋；NPC `shenggu`→`evt_shenggu`、寶箱×1；南口 trigger `evt_go_dali`(ch>=13) |
| dali | 大理城 | 30x22 | town2 | shore | 無 | 蒼山洱海風（水+花+白牆）；`shop_dl` 商店、`innkeep_dl` 休息(60文)；西口→qilin 入口 trigger |
| qilin | 火麒麟洞 | 24x18 | boss | cave | m1/m2/m4 | 火紅洞窟（岩石/山壁、紅毯當熔岩帶）、寶箱×2、洞底 `evt_qilin_boss`(ch==13) |
| nanzhao | 南詔城 | 30x24 | town | forest | 無 | 異域王城；`shop_nz` 商店、`innkeep_nz` 休息(100文)、路人憂心國事；王宮門 trigger `evt_go_digong`(ch>=14)→shuimi |
| shuimi | 水底迷宮 | 26x22 | tower | cave | m22/m14/m18 | 幽藍水宮迷路（水/深水/橋/石柱）、寶箱×2、迷宮底 warp→digong |
| digong | 地下宮殿 | 24x16 | boss | tower | 無 | final 氣氛（石柱/紅毯/深水緣）、宮心 `evt_final`(ch==15) |

寶箱用高階品（xianlu/jiuzhuan/tianxianyulu/fengwangmi/huanhunxiang），旗標 c_ 前綴。
商店進貨由 battle agent 的 ITEMS 定價；建議愈後期賣愈高階。

## 必備事件 ID（story agent）

`evt_tomb_gate` `evt_tomb_boss` `evt_go_guiyin` `evt_guiyin_boss` `evt_feizei` `evt_go_hama`
`evt_anu_join` `evt_hama_boss` `evt_go_jing` `evt_spider_boss` `evt_shenggu` `evt_go_dali`
`evt_qilin_boss` `evt_go_digong` `evt_final`

劇情要求（全部原創對白，不可抄攻略站文字）：
- 口吻沿用。阿奴：古靈精怪苗族少女，自稱「小阿奴」，喚月如「姊姊」、逍遙「呆子」。
- ch9 靈兒離隊是重要情感戲（逍遙自責、月如打氣）；此後各章對白要持續牽掛靈兒。
- `evt_anu_join`：眾人中蟾毒倒地→阿奴唱蠱歌解毒→鬥嘴→join anu→ch=12 由 evt_hama_boss 設定（anu join 後 ch 仍 11）。
- `evt_final`（重頭戲 30+ 指令）：三連戰 wuwang → shuimo →（救靈兒 join+healall）→ baiyue2；
  各戰之間有對話喘息；敗北=Game Over；勝後四人收尾+靈兒身世點題+大結局 ending 字幕 24~30 行
  （後記+製作名單梗+「-全劇終-」「感謝遊玩完整版」）。
- 每個事件處理重複觸發（if ch 分支）；跨圖一律 entry。
- 女飛賊事件結尾她敗逃留線索（不入隊）。

## 戰鬥資料（battle agent）

### 新角色
```
anu: { name:'阿奴', sprite:'anu', joinLv:12,
  growth:{hp:[70,18],mp:[36,11],atk:[10,3],mag:[14,4],def:[7,2],spd:[14,3],luk:[12,2]},
  learn:[{lv:1,skill:'fenggu'},{lv:13,skill:'dieyu'},{lv:14,skill:'wanyi'}] }
```

### 新技能（id 固定）
`fenggu`蜂蠱(magic單體,fx wind)、`dieyu`蝶舞(heal全體 target:'allies')、`wanyi`萬蟻蝕象(magic全體,fx wind)、
`jianshen`劍神(逍遙 learn 表追加 lv15, phys全體大)、`nutao`怒濤劍(月如 learn 表追加 lv14, phys單體大)、
`xuepu`雪霰咒(靈兒 learn 表追加 lv14, magic全體, fx water)

### 新物品（id 固定）
`xianlu`仙露(HP+1200,450文)、`jiuzhuan`九轉還魂丹(revive rate:1.0,800文)、
`qilinjiao`麒麟角(key,劇情)、`yufu`將軍玉符(key,劇情，赤鬼王戰後由事件 give)

### 新敵人（id 固定；sprite 鍵用下表，引擎以點陣圖實作）

雜魚（exp/gold 由平衡目標推）：
| id | 名稱 | sprite | | id | 名稱 | sprite |
|---|---|---|---|---|---|---|
| m2 | 燐火 | m2 | | m19 | 怨靈 | m19 |
| m13 | 山魈 | m13 | | m16 | 石甲蠱 | m16 |
| m7 | 陰魂 | m7 | | m14 | 蟾妖 | m14 |
| m18 | 涎滑怪 | m18 | | m6 | 青蟒 | m6 |
| m9 | 毒蛾 | m9 | | m10 | 蠱蟲 | m10 |
| m1 | 火鬼 | m1 | | m4 | 洞妖 | m4 |
| m3 | 藤精 | m3 | | m12 | 草魅 | m12 |
| m22 | 魚妖 | m22 | | | | |

BOSS：
| id | 名稱 | sprite | 時點 | 平衡目標（帶 3~6 補品、2000 次模擬） |
|---|---|---|---|---|
| chiguiwang | 赤鬼王 | m8 | ch8 三人 lv11~12 | 勝率 ~85% |
| shizhanglao | 石長老 | m16 | ch9 三人 lv12~13 | ~85%（高防，技能石化重擊=高傷單體） |
| feizei | 女飛賊 | feizei | ch10 二人(逍遙月如) lv13 | ~88%（高速高閃避感=spd 高） |
| jinchan | 金蟾鬼母 | m14 | ch11 三人(含阿奴) lv13~14 | ~85%（毒霧全體） |
| duniang | 毒娘子 | duniang | ch12 三人 lv14 | ~85%（前哨 spider×2 消耗後） |
| huoqilin | 火麒麟 | m15 | ch13 三人 lv15 | ~85%（烈焰全體強） |
| wuwang | 巫王樹妖 | m3 | ch15 三人 lv16 | 三連戰第一場 ~95% |
| shuimo2 | 水魔獸·再臨 | shuimo | ch15 三人 lv16 | 第二場 ~92%（沿用 shuimo 圖，數值新開 id） |
| baiyue2 | 拜月教主·真身 | baiyue2 | ch15 四人 lv16（靈兒歸隊滿血） | 終戰 ~88%、14~18 回合、hp 5200~6000 |

雜魚平衡：將軍塚 lv10→12；鬼陰 lv12→13；蛤蟆 lv13→14；蜘蛛森林 lv14→15；麒麟洞 lv15→16；
水底迷宮 lv16（撐到終戰）。每場 exp 隨段位 260→700 遞增。經驗曲線沿用。
模擬結論寫進檔案註解。INIT 不變。

## 驗收

各 agent：node --check 自己的檔案 + 跑 `/Users/diro/project/rpg-game/build.sh` 串接通過。
（build.sh 已含 03b——若 cat 清單沒有，請在 03 之後補上 `parts/03b_data_maps2.js`。）
maps agent 用 node 腳本驗證列長/可走/觸發座標/BFS 連通（同第一幕標準）。
