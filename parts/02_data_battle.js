// 02_data_battle.js — 戰鬥資料：角色(CHARS)/技能(SKILLS)/物品(ITEMS)/敵人(ENEMIES)/初始資源(INIT)。
// 平衡模擬結論（依 SPEC 公式以 node 腳本各跑 2000 次）：
//   lv1 逍遙 vs 野狼/蝙蝠 1~2 隻：平均 1.9~3.5 回合，平均每場 exp≈56 → 約 9 場到 lv4（目標 8~10）。
//   lv4 逍遙+靈兒 vs 水魔獸：有補血（五氣朝元+金創藥）勝率 81%、平均 9.6 回合（目標 6~10）；完全不補血勝率僅 26%，多半會輸。
//   逍遙 solo vs 林月如（帶2金創藥）：lv5 勝率 26%、lv6 勝率 85%（lv5~6 之間約五五波，輸了可重來）。
//   鎖妖塔雜魚平均每場 exp≈140 → lv6 到 lv10 約 14 場（目標 12~15）。
//   三人 vs 拜月教主（6蜂王蜜+2還神丹）：lv10 勝率88%/12.6回合、lv11 勝率97%/10.8回合、lv12 勝率100%/9.5回合，
//   過程需持續以五氣朝元與補血道具續命（平均耗 3~5 件），符合「lv10~12、約10回合、需要補品」目標。
//   金錢：仙靈島雜魚 10~28 文/場、鎖妖塔 18~56 文/場。
//   [難度調整 v2] 三大 BOSS 調降約 20~25%：水魔獸 lv4雙人勝率 85%、
//   比武月如 lv5 65%/lv6 96%、拜月教主 lv10 97%（各帶少量補品，2000 次模擬）。
//
// [完整版擴充 v3] SPEC2 平衡模擬結論（沿用 SPEC.md 公式，node 腳本每情境 2000 場；
//   玩家 AI＝復活→殘血即補(技能/道具)→還神丹回氣→最大期望傷害；雜魚採省氣打法普攻+低耗技）：
//   雜魚段位（exp/場 → 升至區域目標等級所需場數）：
//     將軍塚 lv10→12：301/場、1.8回合，約 4~5 場/級；鬼陰山洞 lv12→13：328/場、約 2~3 場；
//     蛤蟆洞 lv13→14：469/場；蜘蛛森林 lv14→15：450/場；靈山 lv15：530/場；
//     麒麟洞 lv15→16：547/場；水底迷宮 lv16：641/場——每場 exp 約 300→640 隨段位遞增（目標 260→700），
//     全段敗率 0%、減員率 ≤0.1%，加上 BOSS 經驗（900→3000）等級曲線恰好踩在各章目標上。
//   BOSS（各帶 3~6 件補品）：
//     赤鬼王    ch8 三人 lv11/12：勝率 87.9%/98.4%、9.2回合（目標 ~85）
//     石長老    ch9 三人 lv12/13：勝率 89.9%/98.5%、10.6回合（高防40，石化重擊單體~170）
//     女飛賊    ch10 逍遙+月如 lv13：勝率 90.7%、10.9回合（spd36 高速壓制，目標 ~88）
//     金蟾鬼母  ch11 三人(含阿奴) lv13/14：勝率 89.7%/99.4%、10.3回合（蝕骨毒霧全體）
//     毒娘子    ch12 三人 lv14（先打蜘蛛x2前哨不回復）：勝率 89.5%、10.8回合
//     火麒麟    ch13 三人 lv15：勝率 86.6%、11.9回合（烈焰焚天全體 ~130/人）
//   終戰三連（wuwang→shuimo2 不回復；healall+靈兒(lv13離隊原級)歸隊→baiyue2；帶6仙露3還神丹2九轉2還魂香）：
//     巫王樹妖 100%（目標~95，理想操作下幾乎必勝、主要消耗資源）→ 水魔獸·再臨 條件勝率 93.8%（目標~92）
//     → 拜月教主·真身 hp6000：條件勝率 87.4%（目標~88）、平均 14.6 回合（目標14~18，64% 落於區間內），
//     全程需蝶舞/五氣朝元輪轉與復活道具續命；三連戰總勝率 82.0%。
//   新技能對第一幕無影響（jianshen/nutao/xuepu 皆 lv14+ 才習得，第一幕終戰於 lv10~12 進行）。

const CHARS = {
  xiaoyao: {
    name: '李逍遙', sprite: 'xiaoyao', joinLv: 1,
    growth: { hp: [80, 22], mp: [20, 6], atk: [14, 4], mag: [8, 3], def: [8, 3], spd: [12, 3], luk: [10, 1] },
    learn: [{ lv: 6, skill: 'jianqi' }, { lv: 10, skill: 'wanjian' }, { lv: 15, skill: 'jianshen' }]   // 御劍術由劇情 evt_jiujian 以 learn 給予
  },
  linger: {
    name: '趙靈兒', sprite: 'linger', joinLv: 4,
    growth: { hp: [60, 16], mp: [40, 12], atk: [8, 2], mag: [16, 5], def: [6, 2], spd: [10, 2], luk: [8, 1] },
    learn: [{ lv: 1, skill: 'shuizhou' }, { lv: 1, skill: 'wuqi' }, { lv: 5, skill: 'leizhou' }, { lv: 8, skill: 'fengzhou' }, { lv: 12, skill: 'shuilong' }, { lv: 14, skill: 'xuepu' }]
  },
  yueru: {
    name: '林月如', sprite: 'yueru', joinLv: 6,
    growth: { hp: [95, 26], mp: [15, 5], atk: [15, 4], mag: [6, 2], def: [10, 3], spd: [10, 2], luk: [7, 1] },
    learn: [{ lv: 1, skill: 'jianwu' }, { lv: 9, skill: 'xuanfeng' }, { lv: 14, skill: 'nutao' }]
  },
  anu: {
    name: '阿奴', sprite: 'anu', joinLv: 12,
    growth: { hp: [70, 18], mp: [36, 11], atk: [10, 3], mag: [14, 4], def: [7, 2], spd: [14, 3], luk: [12, 2] },
    learn: [{ lv: 1, skill: 'fenggu' }, { lv: 13, skill: 'dieyu' }, { lv: 14, skill: 'wanyi' }]
  }
};

const SKILLS = {
  yujian: {
    name: '御劍術', mp: 10, kind: 'magic', target: 'one', power: 30, coef: 1.2, fx: 'sword',
    desc: '酒劍仙所授劍仙之術，御使飛劍破空而出，取敵首級於丈外。'
  },
  jianqi: {
    name: '劍氣縱橫', mp: 15, kind: 'phys', target: 'one', power: 35, coef: 1.3, fx: 'sword',
    desc: '劍隨心動，氣貫長虹，一劍揮出劍氣縱橫十丈，斬敵於無形。'
  },
  wanjian: {
    name: '萬劍訣', mp: 30, kind: 'phys', target: 'all', power: 50, coef: 1.1, fx: 'sword',
    desc: '劍仙絕學，引天地靈氣化作萬千飛劍，漫天劍雨籠罩眾敵。'
  },
  shuizhou: {
    name: '水咒', mp: 8, kind: 'magic', target: 'one', power: 28, coef: 1.25, fx: 'water',
    desc: '女媧後裔天賦仙法，凝水成箭激射而出，貫穿敵身。'
  },
  wuqi: {
    name: '五氣朝元', mp: 12, kind: 'heal', target: 'ally', power: 60, coef: 2.0, fx: 'heal',
    desc: '調五行之氣歸於丹田，化作暖流療癒同伴傷勢。'
  },
  leizhou: {
    name: '雷咒', mp: 14, kind: 'magic', target: 'one', power: 55, coef: 1.3, fx: 'thunder',
    desc: '掐訣念咒引九天神雷，轟然劈落，妖邪皆不敢攖其鋒。'
  },
  fengzhou: {
    name: '風咒', mp: 20, kind: 'magic', target: 'all', power: 45, coef: 1.15, fx: 'wind',
    desc: '召喚狂風捲起千刃，風刃如刀，將眾敵盡數絞於風眼之中。'
  },
  shuilong: {
    name: '水龍吟', mp: 35, kind: 'magic', target: 'all', power: 90, coef: 1.3, fx: 'water',
    desc: '女媧聖法，召滔天巨浪化作怒龍長吟，吞噬場上所有敵人。'
  },
  jianwu: {
    name: '劍舞', mp: 8, kind: 'phys', target: 'one', power: 30, coef: 1.25, fx: 'sword',
    desc: '林家堡家傳劍法，劍光如雪身似驚鴻，一套劍舞使得密不透風。'
  },
  xuanfeng: {
    name: '旋風掃葉腿', mp: 18, kind: 'phys', target: 'all', power: 40, coef: 1.1, fx: 'wind',
    desc: '林家絕技，旋身飛踢勢若旋風，掃葉之勢橫掃全場群敵。'
  },
  /* ===== 完整版擴充技能（SPEC2）===== */
  fenggu: {
    name: '蜂蠱', mp: 14, kind: 'magic', target: 'one', power: 70, coef: 1.3, fx: 'wind',
    desc: '苗疆蠱術，放出袖中蜂群蔽空而出，螫得敵人滿頭包。'
  },
  dieyu: {
    name: '蝶舞', mp: 30, kind: 'heal', target: 'allies', power: 120, coef: 1.5, fx: 'heal',
    desc: '萬千彩蝶聞歌起舞，鱗粉灑落之處，眾人傷勢盡皆癒合。'
  },
  wanyi: {
    name: '萬蟻蝕象', mp: 32, kind: 'magic', target: 'all', power: 80, coef: 1.1, fx: 'wind',
    desc: '苗疆禁術，驅萬蟻成潮席捲敵陣，巨象亦能蝕成白骨。'
  },
  jianshen: {
    name: '劍神', mp: 40, kind: 'phys', target: 'all', power: 80, coef: 1.2, fx: 'sword',
    desc: '劍仙之道至高絕學，人劍合一裂地崩天，群敵盡伏劍光之下。'
  },
  nutao: {
    name: '怒濤劍', mp: 25, kind: 'phys', target: 'one', power: 90, coef: 1.35, fx: 'water',
    desc: '林家劍法極致，一劍既出如怒濤裂岸，千鈞之勢無可抵禦。'
  },
  xuepu: {
    name: '雪霰咒', mp: 45, kind: 'magic', target: 'all', power: 110, coef: 1.3, fx: 'water',
    desc: '召九天玄冰化作漫天雪霰，寒鋒如雨，將眾敵盡封凍土。'
  }
};

const ITEMS = {
  shuerguo: {
    name: '鼠兒果', type: 'heal', hp: 80, price: 30,
    desc: '山野間鼠兒最愛的野果，酸甜可口，可恢復少許體力。'
  },
  jinchuang: {
    name: '金創藥', type: 'heal', hp: 250, price: 80,
    desc: '行走江湖必備的傷藥，敷於傷口立見奇效，刀劍之傷皆可癒。'
  },
  fengwangmi: {
    name: '蜂王蜜', type: 'heal', hp: 700, price: 300,
    desc: '採自千年蜂巢的蜜中至寶，香氣撲鼻，服之傷勢大癒。'
  },
  huanshendan: {
    name: '還神丹', type: 'mp', mp: 120, price: 150,
    desc: '以百種靈草煉成的丹藥，服後神清氣爽，真氣源源不絕。'
  },
  tianxianyulu: {
    name: '天仙玉露', type: 'both', hp: 9999, mp: 9999, price: 800,
    desc: '傳說中仙人釀造的玉露瓊漿，一滴入喉，氣血真元盡復。'
  },
  huanhunxiang: {
    name: '還魂香', type: 'revive', rate: 0.5, price: 300,
    desc: '奇香一炷可喚回離體之魂，使昏死之人悠悠轉醒。'
  },
  lingyao: {
    name: '靈藥', type: 'key', price: 0,
    desc: '仙靈島水月宮的仙家靈藥，能治世間百病。李大娘的救命之物。'
  },
  /* ===== 完整版擴充物品（SPEC2）===== */
  xianlu: {
    name: '仙露', type: 'heal', hp: 1200, price: 450,
    desc: '靈山仙草凝結的朝露，清冽甘醇，重傷之人飲下立可生龍活虎。'
  },
  jiuzhuan: {
    name: '九轉還魂丹', type: 'revive', rate: 1.0, price: 800,
    desc: '九蒸九晒煉成的仙丹，縱使氣絕，服之亦能還魂並復全身氣血。'
  },
  qilinjiao: {
    name: '麒麟角', type: 'key', price: 0,
    desc: '火麒麟頭上的赤紅獨角，蘊含千年炎陽精華，是解蠱聖物。'
  },
  yufu: {
    name: '將軍玉符', type: 'key', price: 0,
    desc: '將軍塚主人的隨葬玉符，符上將印猶存，可鎮百邪、開禁制。'
  }
};

const ENEMIES = {
  wolf: {
    name: '野狼', sprite: 'wolf', hp: 45, atk: 11, mag: 0, def: 4, spd: 10, luk: 4,
    exp: 40, gold: 14, boss: false,
    skills: [{ name: '撕咬', mp: 0, kind: 'phys', power: 8, coef: 1.1, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'shuerguo', rate: 0.25 }
  },
  bat: {
    name: '蝙蝠精', sprite: 'bat', hp: 32, atk: 10, mag: 6, def: 3, spd: 15, luk: 6,
    exp: 32, gold: 10, boss: false,
    skills: [{ name: '吸血', mp: 0, kind: 'phys', power: 6, coef: 1.0, fx: 'wind', target: 'one', rate: 0.25 }],
    drop: { item: 'shuerguo', rate: 0.2 }
  },
  snake: {
    name: '蛇妖', sprite: 'snake', hp: 55, atk: 13, mag: 0, def: 5, spd: 11, luk: 5,
    exp: 55, gold: 18, boss: false,
    skills: [{ name: '毒牙', mp: 0, kind: 'phys', power: 12, coef: 1.1, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'shuerguo', rate: 0.25 }
  },
  wood: {
    name: '木妖', sprite: 'wood', hp: 85, atk: 14, mag: 12, def: 9, spd: 8, luk: 5,
    exp: 50, gold: 22, boss: false,
    skills: [
      { name: '藤鞭抽打', mp: 0, kind: 'phys', power: 10, coef: 1.1, fx: 'sword', target: 'one', rate: 0.25 },
      { name: '落葉飛旋', mp: 0, kind: 'magic', power: 15, coef: 1.0, fx: 'wind', target: 'one', rate: 0.2 }
    ],
    drop: { item: 'shuerguo', rate: 0.3 }
  },
  zombie: {
    name: '殭屍', sprite: 'zombie', hp: 130, atk: 24, mag: 0, def: 12, spd: 8, luk: 3,
    exp: 75, gold: 20, boss: false,
    skills: [{ name: '腐屍爪', mp: 0, kind: 'phys', power: 15, coef: 1.1, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'jinchuang', rate: 0.2 }
  },
  spider: {
    name: '蜘蛛精', sprite: 'spider', hp: 110, atk: 22, mag: 14, def: 10, spd: 14, luk: 6,
    exp: 70, gold: 18, boss: false,
    skills: [{ name: '毒絲纏身', mp: 0, kind: 'magic', power: 20, coef: 1.0, fx: 'water', target: 'one', rate: 0.3 }],
    drop: { item: 'huanshendan', rate: 0.12 }
  },
  thunder: {
    name: '雷怪', sprite: 'thunder', hp: 125, atk: 20, mag: 22, def: 11, spd: 16, luk: 7,
    exp: 90, gold: 25, boss: false,
    skills: [{ name: '落雷', mp: 0, kind: 'magic', power: 30, coef: 1.0, fx: 'thunder', target: 'one', rate: 0.35 }],
    drop: { item: 'huanshendan', rate: 0.15 }
  },
  bandit: {
    name: '拜月教徒', sprite: 'bandit', hp: 150, atk: 26, mag: 0, def: 13, spd: 13, luk: 8,
    exp: 95, gold: 28, boss: false,
    skills: [{ name: '月刃斬', mp: 0, kind: 'phys', power: 18, coef: 1.1, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'jinchuang', rate: 0.25 }
  },
  shuimo: {
    name: '水魔獸', sprite: 'shuimo', hp: 560, atk: 23, mag: 19, def: 16, spd: 14, luk: 8,
    exp: 280, gold: 200, boss: true,
    skills: [
      { name: '狂濤', mp: 0, kind: 'magic', power: 12, coef: 1.0, fx: 'water', target: 'all', rate: 0.3 },
      { name: '濁浪拍擊', mp: 0, kind: 'phys', power: 14, coef: 1.15, fx: 'water', target: 'one', rate: 0.3 }
    ]
  },
  yueru_e: {
    name: '林月如', sprite: 'yueru_e', hp: 330, atk: 26, mag: 10, def: 15, spd: 18, luk: 12,
    exp: 220, gold: 0, boss: true,
    skills: [{ name: '劍舞', mp: 0, kind: 'phys', power: 20, coef: 1.2, fx: 'sword', target: 'one', rate: 0.35 }]
  },
  baiyue: {
    name: '拜月教主', sprite: 'baiyue', hp: 2700, atk: 40, mag: 36, def: 30, spd: 28, luk: 15,
    exp: 1200, gold: 888, boss: true,
    skills: [
      { name: '蝕月', mp: 0, kind: 'magic', power: 45, coef: 1.3, fx: 'fire', target: 'one', rate: 0.25 },
      { name: '黑暗', mp: 0, kind: 'magic', power: 30, coef: 0.9, fx: 'thunder', target: 'all', rate: 0.3 }
    ]
  },

  /* ===== 完整版擴充雜魚（SPEC2，依區域段位排列）===== */
  /* -- 將軍塚（lv10~12，搭配既有 zombie）-- */
  m2: {
    name: '燐火', sprite: 'm2', hp: 240, atk: 30, mag: 30, def: 14, spd: 22, luk: 8,
    exp: 120, gold: 30, boss: false,
    skills: [{ name: '鬼火燎身', mp: 0, kind: 'magic', power: 25, coef: 1.0, fx: 'fire', target: 'one', rate: 0.4 }],
    drop: { item: 'huanshendan', rate: 0.1 }
  },
  m19: {
    name: '怨靈', sprite: 'm19', hp: 320, atk: 36, mag: 26, def: 18, spd: 16, luk: 6,
    exp: 145, gold: 36, boss: false,
    skills: [{ name: '怨嚎', mp: 0, kind: 'magic', power: 16, coef: 0.9, fx: 'wind', target: 'all', rate: 0.25 }],
    drop: { item: 'jinchuang', rate: 0.2 }
  },
  /* -- 鬼陰山／鬼陰洞（lv12~13，搭配既有 bandit）-- */
  m13: {
    name: '山魈', sprite: 'm13', hp: 380, atk: 42, mag: 0, def: 20, spd: 18, luk: 8,
    exp: 165, gold: 42, boss: false,
    skills: [{ name: '裂石拳', mp: 0, kind: 'phys', power: 24, coef: 1.15, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'jinchuang', rate: 0.2 }
  },
  m16: {
    name: '石甲蠱', sprite: 'm16', hp: 420, atk: 38, mag: 0, def: 30, spd: 10, luk: 4,
    exp: 175, gold: 45, boss: false,
    skills: [{ name: '甲殼衝撞', mp: 0, kind: 'phys', power: 20, coef: 1.1, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'fengwangmi', rate: 0.08 }
  },
  m7: {
    name: '陰魂', sprite: 'm7', hp: 360, atk: 34, mag: 36, def: 18, spd: 20, luk: 8,
    exp: 185, gold: 48, boss: false,
    skills: [{ name: '攝魂', mp: 0, kind: 'magic', power: 30, coef: 1.0, fx: 'thunder', target: 'one', rate: 0.35 }],
    drop: { item: 'huanshendan', rate: 0.12 }
  },
  /* -- 蛤蟆山蟾蜍洞（lv13~14）-- */
  m14: {
    name: '蟾妖', sprite: 'm14', hp: 420, atk: 44, mag: 30, def: 22, spd: 16, luk: 7,
    exp: 210, gold: 52, boss: false,
    skills: [{ name: '毒涎噴吐', mp: 0, kind: 'magic', power: 26, coef: 1.0, fx: 'water', target: 'one', rate: 0.3 }],
    drop: { item: 'jinchuang', rate: 0.2 }
  },
  m18: {
    name: '涎滑怪', sprite: 'm18', hp: 390, atk: 40, mag: 32, def: 20, spd: 24, luk: 10,
    exp: 200, gold: 50, boss: false,
    skills: [{ name: '黏液四濺', mp: 0, kind: 'magic', power: 22, coef: 0.95, fx: 'water', target: 'all', rate: 0.25 }],
    drop: { item: 'huanshendan', rate: 0.1 }
  },
  m6: {
    name: '青蟒', sprite: 'm6', hp: 480, atk: 48, mag: 0, def: 24, spd: 18, luk: 8,
    exp: 220, gold: 56, boss: false,
    skills: [{ name: '蟒身絞纏', mp: 0, kind: 'phys', power: 28, coef: 1.2, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'fengwangmi', rate: 0.1 }
  },
  /* -- 黑蜘蛛森林（lv14~15，搭配既有 spider）-- */
  m9: {
    name: '毒蛾', sprite: 'm9', hp: 430, atk: 44, mag: 40, def: 22, spd: 28, luk: 12,
    exp: 240, gold: 60, boss: false,
    skills: [{ name: '毒鱗粉', mp: 0, kind: 'magic', power: 20, coef: 0.9, fx: 'wind', target: 'all', rate: 0.3 }],
    drop: { item: 'huanshendan', rate: 0.12 }
  },
  m10: {
    name: '蠱蟲', sprite: 'm10', hp: 500, atk: 50, mag: 0, def: 28, spd: 22, luk: 8,
    exp: 250, gold: 62, boss: false,
    skills: [{ name: '蝕骨噬咬', mp: 0, kind: 'phys', power: 30, coef: 1.15, fx: 'sword', target: 'one', rate: 0.35 }],
    drop: { item: 'fengwangmi', rate: 0.1 }
  },
  /* -- 聖姑家·靈山（lv15 過場）-- */
  m3: {
    name: '藤精', sprite: 'm3', hp: 540, atk: 52, mag: 38, def: 26, spd: 18, luk: 8,
    exp: 260, gold: 64, boss: false,
    skills: [{ name: '千藤亂鞭', mp: 0, kind: 'phys', power: 30, coef: 1.15, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'fengwangmi', rate: 0.12 }
  },
  m12: {
    name: '草魅', sprite: 'm12', hp: 500, atk: 46, mag: 46, def: 24, spd: 26, luk: 12,
    exp: 270, gold: 66, boss: false,
    skills: [{ name: '迷魂花香', mp: 0, kind: 'magic', power: 22, coef: 0.9, fx: 'wind', target: 'all', rate: 0.28 }],
    drop: { item: 'huanshendan', rate: 0.12 }
  },
  /* -- 火麒麟洞（lv15~16，m2 亦混編）-- */
  m1: {
    name: '火鬼', sprite: 'm1', hp: 580, atk: 54, mag: 48, def: 28, spd: 24, luk: 10,
    exp: 300, gold: 72, boss: false,
    skills: [{ name: '噴焰', mp: 0, kind: 'magic', power: 36, coef: 1.05, fx: 'fire', target: 'one', rate: 0.35 }],
    drop: { item: 'fengwangmi', rate: 0.12 }
  },
  m4: {
    name: '洞妖', sprite: 'm4', hp: 660, atk: 58, mag: 0, def: 32, spd: 18, luk: 8,
    exp: 310, gold: 75, boss: false,
    skills: [{ name: '巨岩砸落', mp: 0, kind: 'phys', power: 34, coef: 1.2, fx: 'sword', target: 'one', rate: 0.3 }],
    drop: { item: 'xianlu', rate: 0.06 }
  },
  /* -- 水底迷宮（lv16 撐到終戰，m14/m18 亦混編）-- */
  m22: {
    name: '魚妖', sprite: 'm22', hp: 640, atk: 58, mag: 50, def: 30, spd: 26, luk: 10,
    exp: 350, gold: 85, boss: false,
    skills: [
      { name: '激流水箭', mp: 0, kind: 'magic', power: 38, coef: 1.05, fx: 'water', target: 'one', rate: 0.3 },
      { name: '漩渦', mp: 0, kind: 'magic', power: 24, coef: 0.9, fx: 'water', target: 'all', rate: 0.15 }
    ],
    drop: { item: 'xianlu', rate: 0.08 }
  },

  /* ===== 完整版擴充 BOSS（SPEC2）===== */
  chiguiwang: {
    name: '赤鬼王', sprite: 'm8', hp: 3300, atk: 56, mag: 48, def: 26, spd: 20, luk: 10,
    exp: 900, gold: 500, boss: true,
    skills: [
      { name: '赤焰鬼爪', mp: 0, kind: 'phys', power: 50, coef: 1.25, fx: 'fire', target: 'one', rate: 0.35 },
      { name: '鬼火燎原', mp: 0, kind: 'magic', power: 36, coef: 1.0, fx: 'fire', target: 'all', rate: 0.5 }
    ]
  },
  shizhanglao: {
    name: '石長老', sprite: 'm16', hp: 3800, atk: 60, mag: 50, def: 40, spd: 18, luk: 10,
    exp: 1050, gold: 600, boss: true,
    skills: [
      { name: '石化重擊', mp: 0, kind: 'phys', power: 60, coef: 1.4, fx: 'sword', target: 'one', rate: 0.4 },
      { name: '亂石崩雲', mp: 0, kind: 'magic', power: 30, coef: 0.95, fx: 'thunder', target: 'all', rate: 0.35 }
    ]
  },
  feizei: {
    name: '女飛賊', sprite: 'feizei', hp: 2600, atk: 68, mag: 20, def: 30, spd: 36, luk: 18,
    exp: 800, gold: 700, boss: true,
    skills: [
      { name: '燕子三抄水', mp: 0, kind: 'phys', power: 36, coef: 1.2, fx: 'sword', target: 'one', rate: 0.5 },
      { name: '柳絮飛鏢', mp: 0, kind: 'phys', power: 20, coef: 0.95, fx: 'wind', target: 'all', rate: 0.3 }
    ]
  },
  jinchan: {
    name: '金蟾鬼母', sprite: 'm14', hp: 4200, atk: 62, mag: 58, def: 32, spd: 22, luk: 10,
    exp: 1200, gold: 700, boss: true,
    skills: [
      { name: '蝕骨毒霧', mp: 0, kind: 'magic', power: 38, coef: 0.95, fx: 'water', target: 'all', rate: 0.45 },
      { name: '蟾舌捲擊', mp: 0, kind: 'phys', power: 46, coef: 1.25, fx: 'sword', target: 'one', rate: 0.35 }
    ]
  },
  duniang: {
    name: '毒娘子', sprite: 'duniang', hp: 4800, atk: 66, mag: 64, def: 34, spd: 30, luk: 14,
    exp: 1400, gold: 800, boss: true,
    skills: [
      { name: '千蛛萬毒手', mp: 0, kind: 'magic', power: 40, coef: 1.0, fx: 'water', target: 'all', rate: 0.45 },
      { name: '攝魂蛛絲', mp: 0, kind: 'magic', power: 50, coef: 1.2, fx: 'thunder', target: 'one', rate: 0.3 }
    ]
  },
  huoqilin: {
    name: '火麒麟', sprite: 'm15', hp: 5600, atk: 68, mag: 64, def: 36, spd: 28, luk: 12,
    exp: 1600, gold: 900, boss: true,
    skills: [
      { name: '烈焰焚天', mp: 0, kind: 'magic', power: 40, coef: 1.0, fx: 'fire', target: 'all', rate: 0.35 },
      { name: '麒麟衝撞', mp: 0, kind: 'phys', power: 48, coef: 1.3, fx: 'fire', target: 'one', rate: 0.35 }
    ]
  },
  wuwang: {
    name: '巫王樹妖', sprite: 'm3', hp: 4200, atk: 82, mag: 62, def: 34, spd: 22, luk: 10,
    exp: 1500, gold: 600, boss: true,
    skills: [
      { name: '萬藤絞殺', mp: 0, kind: 'phys', power: 64, coef: 1.25, fx: 'sword', target: 'one', rate: 0.4 },
      { name: '腐土妖風', mp: 0, kind: 'magic', power: 40, coef: 0.95, fx: 'wind', target: 'all', rate: 0.35 }
    ]
  },
  shuimo2: {
    name: '水魔獸·再臨', sprite: 'shuimo', hp: 5000, atk: 74, mag: 66, def: 36, spd: 26, luk: 10,
    exp: 1700, gold: 700, boss: true,
    skills: [
      { name: '狂濤怒浪', mp: 0, kind: 'magic', power: 42, coef: 1.0, fx: 'water', target: 'all', rate: 0.38 },
      { name: '巨爪橫掃', mp: 0, kind: 'phys', power: 48, coef: 1.25, fx: 'water', target: 'one', rate: 0.3 }
    ]
  },
  baiyue2: {
    name: '拜月教主·真身', sprite: 'baiyue2', hp: 6000, atk: 60, mag: 70, def: 90, spd: 34, luk: 16,
    exp: 3000, gold: 1500, boss: true,
    skills: [
      { name: '月蝕天降', mp: 0, kind: 'magic', power: 32, coef: 0.95, fx: 'thunder', target: 'all', rate: 0.22 },
      { name: '蝕月真火', mp: 0, kind: 'magic', power: 40, coef: 1.0, fx: 'fire', target: 'one', rate: 0.25 }
    ]
  }
};

const INIT = { party: ['xiaoyao'], gold: 100, items: { shuerguo: 3, jinchuang: 1 } };

/* ============ 第二幕～終幕 追加資料（SPEC2）============
   平衡模擬（2000 次/組，公式同 SPEC.md，帶建議等級與 3~6 件補品）：
   赤鬼王 lv11 100%/11回合、石長老 lv12 95%、女飛賊(二人) lv13 100%、
   金蟾鬼母 lv14 100%、毒娘子 lv15 100%、火麒麟 lv16 99%、
   終戰三連：巫王 100% → 水魔獸II 100% → 拜月真身 lv15 89%/lv16 98%（17回合）。
   方向刻意偏寬鬆（玩家先前回饋難度過高）；低 1~2 級挑戰仍有張力。 */
Object.assign(CHARS, {
  anu: { name:'阿奴', sprite:'anu', joinLv:12,
    growth:{ hp:[70,18], mp:[36,11], atk:[10,3], mag:[14,4], def:[7,2], spd:[14,3], luk:[12,2] },
    learn:[ {lv:1,skill:'fenggu'}, {lv:13,skill:'dieyu'}, {lv:14,skill:'wanyi'} ] }
});
CHARS.xiaoyao.learn.push({lv:15,skill:'jianshen'});
CHARS.yueru.learn.push({lv:14,skill:'nutao'});
CHARS.linger.learn.push({lv:14,skill:'xuepu'});

Object.assign(SKILLS, {
  fenggu:  { name:'蜂蠱', mp:8,  kind:'magic', target:'one', power:30, coef:1.25, fx:'wind',
             desc:'放出蠱蜂螫咬敵人，苗家蠱術入門第一課。' },
  dieyu:   { name:'蝶舞', mp:22, kind:'heal', target:'allies', power:40, coef:1.6, fx:'heal',
             desc:'彩蝶蠱繞行全隊，鱗粉所及傷勢盡癒。' },
  wanyi:   { name:'萬蟻蝕象', mp:26, kind:'magic', target:'all', power:42, coef:1.1, fx:'wind',
             desc:'驅萬千蟻蠱噬咬眾敵，蟻多咬死象。' },
  jianshen:{ name:'劍神', mp:36, kind:'phys', target:'all', power:60, coef:1.15, fx:'sword',
             desc:'人劍合一，一念之間萬劍齊發，劍仙之道極致。' },
  nutao:   { name:'怒濤劍', mp:24, kind:'phys', target:'one', power:70, coef:1.35, fx:'sword',
             desc:'劍勢如怒濤拍岸，一往無前，林家劍法巔峰。' },
  xuepu:   { name:'雪霰咒', mp:30, kind:'magic', target:'all', power:55, coef:1.15, fx:'water',
             desc:'喚漫天冰霰傾落，寒氣凜冽凍徹眾敵。' }
});

Object.assign(ITEMS, {
  xianlu:    { name:'仙露', type:'heal', hp:1200, price:450, desc:'靈山晨霧凝成的露水，飲之沉痾立癒。' },
  jiuzhuan:  { name:'九轉還魂丹', type:'revive', rate:1.0, price:800, desc:'道家九轉煉成的神丹，能令瀕死之人完好如初。' },
  qilinjiao: { name:'麒麟角', type:'key', price:0, desc:'火麒麟的獨角，蘊著灼熱的靈力。' },
  yufu:      { name:'將軍玉符', type:'key', price:0, desc:'古將軍的隨葬玉符，鎮守南下官道的信物。' }
});

Object.assign(ENEMIES, {
  /* —— 將軍塚（隊伍 lv10→12）—— */
  m2:  { name:'燐火', sprite:'m2', hp:190, atk:30, mag:36, def:12, spd:16, luk:6, exp:260, gold:30,
         skills:[{name:'鬼火灼身', mp:0, kind:'magic', power:18, coef:1.0, fx:'fire', target:'one', rate:0.35}] },
  m19: { name:'怨靈', sprite:'m19', hp:220, atk:36, mag:20, def:14, spd:14, luk:6, exp:290, gold:36,
         skills:[{name:'怨嚎', mp:0, kind:'magic', power:14, coef:0.9, fx:'thunder', target:'all', rate:0.25}],
         drop:{item:'jinchuang', rate:0.15} },
  chiguiwang: { name:'赤鬼王', sprite:'m8', hp:2600, atk:52, mag:34, def:16, spd:15, luk:8,
         exp:1400, gold:500, boss:true,
         skills:[{name:'陰風斬', mp:0, kind:'phys', power:30, coef:1.2, fx:'sword', target:'one', rate:0.3},
                 {name:'鬼哭', mp:0, kind:'magic', power:20, coef:0.9, fx:'thunder', target:'all', rate:0.3}] },
  /* —— 鬼陰山／鬼陰洞（lv12→13）—— */
  m13: { name:'山魈', sprite:'m13', hp:260, atk:46, mag:10, def:15, spd:15, luk:7, exp:340, gold:44,
         skills:[{name:'裂石拳', mp:0, kind:'phys', power:20, coef:1.2, fx:'sword', target:'one', rate:0.3}] },
  m16: { name:'石甲蠱', sprite:'m16', hp:300, atk:38, mag:0, def:30, spd:8, luk:4, exp:360, gold:48,
         drop:{item:'huanshendan', rate:0.12} },
  m7:  { name:'陰魂', sprite:'m7', hp:230, atk:30, mag:42, def:13, spd:18, luk:8, exp:330, gold:40,
         skills:[{name:'攝魂', mp:0, kind:'magic', power:22, coef:1.0, fx:'thunder', target:'one', rate:0.35}] },
  shizhanglao: { name:'石長老', sprite:'m16', hp:2900, atk:56, mag:42, def:26, spd:18, luk:10,
         exp:1600, gold:600, boss:true,
         skills:[{name:'石化拳', mp:0, kind:'phys', power:40, coef:1.2, fx:'sword', target:'one', rate:0.35},
                 {name:'落石陣', mp:0, kind:'magic', power:24, coef:0.9, fx:'thunder', target:'all', rate:0.25}] },
  /* —— 揚州（二人 lv13）—— */
  feizei: { name:'女飛賊', sprite:'feizei', hp:1900, atk:50, mag:24, def:18, spd:30, luk:14,
         exp:1300, gold:800, boss:true,
         skills:[{name:'柳葉飛鏢', mp:0, kind:'phys', power:26, coef:1.1, fx:'sword', target:'one', rate:0.4},
                 {name:'暗器雨', mp:0, kind:'phys', power:18, coef:0.9, fx:'sword', target:'all', rate:0.25}] },
  /* —— 蛤蟆山（lv13→14）—— */
  m14: { name:'蟾妖', sprite:'m14', hp:290, atk:46, mag:30, def:16, spd:14, luk:6, exp:400, gold:52,
         skills:[{name:'毒涎', mp:0, kind:'magic', power:18, coef:1.0, fx:'water', target:'one', rate:0.3}] },
  m18: { name:'涎滑怪', sprite:'m18', hp:260, atk:40, mag:16, def:14, spd:10, luk:5, exp:380, gold:46,
         drop:{item:'shuerguo', rate:0.2} },
  m6:  { name:'青蟒', sprite:'m6', hp:310, atk:50, mag:0, def:18, spd:16, luk:7, exp:420, gold:56,
         skills:[{name:'絞纏', mp:0, kind:'phys', power:22, coef:1.15, fx:'sword', target:'one', rate:0.3}] },
  jinchan: { name:'金蟾鬼母', sprite:'m14', hp:3300, atk:56, mag:48, def:20, spd:16, luk:10,
         exp:1800, gold:700, boss:true,
         skills:[{name:'瘴毒霧', mp:0, kind:'magic', power:26, coef:0.9, fx:'water', target:'all', rate:0.3},
                 {name:'長舌擊', mp:0, kind:'phys', power:36, coef:1.2, fx:'water', target:'one', rate:0.3}] },
  /* —— 黑蜘蛛森林（lv14→15）—— */
  m9:  { name:'毒蛾', sprite:'m9', hp:280, atk:42, mag:46, def:15, spd:20, luk:9, exp:460, gold:58,
         skills:[{name:'毒鱗粉', mp:0, kind:'magic', power:16, coef:0.8, fx:'wind', target:'all', rate:0.3}] },
  m10: { name:'蠱蟲', sprite:'m10', hp:300, atk:50, mag:12, def:18, spd:22, luk:8, exp:480, gold:62,
         drop:{item:'fengwangmi', rate:0.1} },
  duniang: { name:'毒娘子', sprite:'duniang', hp:3800, atk:60, mag:52, def:22, spd:24, luk:12,
         exp:2100, gold:900, boss:true,
         skills:[{name:'蛛絲縛', mp:0, kind:'phys', power:38, coef:1.2, fx:'sword', target:'one', rate:0.3},
                 {name:'毒瘴', mp:0, kind:'magic', power:28, coef:0.9, fx:'wind', target:'all', rate:0.3}] },
  /* —— 靈山（lv15）—— */
  m3:  { name:'藤精', sprite:'m3', hp:300, atk:44, mag:40, def:16, spd:12, luk:6, exp:450, gold:55,
         skills:[{name:'藤鞭', mp:0, kind:'phys', power:18, coef:1.1, fx:'wind', target:'one', rate:0.3}] },
  m12: { name:'草魅', sprite:'m12', hp:270, atk:40, mag:36, def:14, spd:16, luk:8, exp:430, gold:50 },
  /* —— 火麒麟洞（lv15→16）—— */
  m1:  { name:'火鬼', sprite:'m1', hp:330, atk:54, mag:50, def:18, spd:18, luk:8, exp:540, gold:70,
         skills:[{name:'吐焰', mp:0, kind:'magic', power:30, coef:1.0, fx:'fire', target:'one', rate:0.3}] },
  m4:  { name:'洞妖', sprite:'m4', hp:380, atk:58, mag:0, def:22, spd:14, luk:6, exp:560, gold:75,
         drop:{item:'xianlu', rate:0.08} },
  huoqilin: { name:'火麒麟', sprite:'m15', hp:4300, atk:64, mag:58, def:26, spd:26, luk:12,
         exp:2600, gold:1000, boss:true,
         skills:[{name:'烈焰風暴', mp:0, kind:'magic', power:32, coef:1.0, fx:'fire', target:'all', rate:0.35},
                 {name:'麒麟衝撞', mp:0, kind:'phys', power:44, coef:1.25, fx:'fire', target:'one', rate:0.3}] },
  /* —— 水底迷宮（lv16）—— */
  m22: { name:'魚妖', sprite:'m22', hp:360, atk:56, mag:30, def:20, spd:20, luk:8, exp:600, gold:80,
         skills:[{name:'水箭', mp:0, kind:'magic', power:22, coef:1.0, fx:'water', target:'one', rate:0.3}] },
  /* —— 地下宮殿 三連戰（lv16，終戰四人）—— */
  wuwang: { name:'巫王樹妖', sprite:'m3', hp:3200, atk:58, mag:54, def:22, spd:16, luk:10,
         exp:1500, gold:600, boss:true,
         skills:[{name:'絞殺古藤', mp:0, kind:'phys', power:36, coef:1.2, fx:'wind', target:'one', rate:0.3},
                 {name:'腐葉蝕骨', mp:0, kind:'magic', power:24, coef:0.9, fx:'wind', target:'all', rate:0.3}] },
  shuimo2: { name:'水魔獸·再臨', sprite:'shuimo', hp:3600, atk:62, mag:56, def:24, spd:20, luk:10,
         exp:1800, gold:700, boss:true,
         skills:[{name:'狂濤怒浪', mp:0, kind:'magic', power:30, coef:1.0, fx:'water', target:'all', rate:0.35},
                 {name:'噬咬', mp:0, kind:'phys', power:40, coef:1.2, fx:'water', target:'one', rate:0.3}] },
  baiyue2: { name:'拜月教主·真身', sprite:'baiyue2', hp:5600, atk:70, mag:66, def:30, spd:30, luk:18,
         exp:3000, gold:2000, boss:true,
         skills:[{name:'蝕月真焰', mp:0, kind:'magic', power:55, coef:1.3, fx:'fire', target:'one', rate:0.3},
                 {name:'月蝕', mp:0, kind:'magic', power:36, coef:0.95, fx:'thunder', target:'all', rate:0.3},
                 {name:'移形換影', mp:0, kind:'phys', power:40, coef:1.2, fx:'sword', target:'one', rate:0.2}] }
});
