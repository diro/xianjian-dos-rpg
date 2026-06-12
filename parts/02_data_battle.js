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
  }
};

const INIT = { party: ['xiaoyao'], gold: 100, items: { shuerguo: 3, jinchuang: 1 } };
