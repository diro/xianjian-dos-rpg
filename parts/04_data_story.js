// 04_data_story.js — 主線劇情事件腳本（EVENTS）：仙劍奇俠傳 DOS 懷舊版完整版
// 第一幕 13 個事件 + 第二幕（SPEC2）15 個事件；evt_tower_top 結尾改為中盤轉折（拜月分身）
const EVENTS = {

  // ── ch0 開場：客棧打工的李逍遙（inn1 auto, cond ch==0 && f_intro==0） ──
  evt_intro: [
    {t:'if', k:'f_intro', op:'==', v:0, then:[
      {t:'flag', k:'f_intro', v:1},
      {t:'fade'},
      {t:'say', who:'', text:'大宋年間，江南余杭鎮，煙雨樓台，市井如織。'},
      {t:'say', who:'', text:'客棧少年李逍遙，自幼父母雙亡，與嬸嬸李大娘相依為命。'},
      {t:'say', who:'', text:'他終日盼著仗劍江湖、做個瀟灑大俠，卻只能在店裡跑堂。'},
      {t:'say', who:'李逍遙', text:'擦桌、掃地、燙酒……李大俠我一身好骨頭，全埋沒在抹布堆裡！'},
      {t:'wait', ms:400},
      {t:'say', who:'', text:'樓上忽然傳來一陣壓抑的咳嗽聲……'},
      {t:'say', who:'李逍遙', text:'是嬸嬸。這病拖了半個多月，鎮上的大夫全都束手無策……'},
      {t:'say', who:'李逍遙', text:'對了，堂裡那位賒帳賒了三天的酒鬼，自稱什麼「劍仙」，且去探探。'},
    ]},
  ],

  // ── ch0→1 酒劍仙：傳授御劍術、指點仙靈島（inn1 NPC jiujian） ──
  evt_jiujian: [
    {t:'if', k:'ch', op:'==', v:0, then:[
      {t:'say', who:'酒劍仙', text:'酒罈雖小乾坤大，壺中日月不計年……小子，再打一壺來！'},
      {t:'say', who:'李逍遙', text:'老先生，您這帳都賒三天了。再喝下去，小店要被您喝倒啦。'},
      {t:'say', who:'酒劍仙', text:'嘖，凡夫俗子！有酒便有劍，有劍便有天下，幾文酒錢算什麼！'},
      {t:'say', who:'李逍遙', text:'吹牛皮誰不會。您老倒是露一手，讓小爺開開眼界？'},
      {t:'sfx', id:'magic'},
      {t:'shake'},
      {t:'say', who:'', text:'話音未落，葫蘆中酒化作一道劍光，繞樑三匝，滴酒不漏！'},
      {t:'say', who:'李逍遙', text:'仙、仙人！仙人在上——請受徒兒一拜！教我劍法吧！'},
      {t:'say', who:'酒劍仙', text:'哈哈哈，又是個想學劍的。也罷，你眉宇間有股俠氣，與我有緣。'},
      {t:'say', who:'李逍遙', text:'師父，其實徒兒求的不只是劍……嬸嬸病重，藥石罔效啊。'},
      {t:'say', who:'酒劍仙', text:'嗯……余杭以西十里湖心，有座仙靈島，島上仙女有靈丹妙藥。'},
      {t:'say', who:'酒劍仙', text:'只是島有結界、妖物出沒，凡人難近。先傳你一招「御劍術」防身。'},
      {t:'fade'},
      {t:'sfx', id:'lvup'},
      {t:'learn', who:'xiaoyao', skill:'yujian'},
      {t:'say', who:'酒劍仙', text:'口訣已入你心。記住，劍是死的，心是活的，莫負俠義二字。'},
      {t:'say', who:'李逍遙', text:'多謝師父！等嬸嬸病好，徒兒給您打十罈女兒紅賠罪！'},
      {t:'say', who:'酒劍仙', text:'哈哈哈……痛快！去吧，有緣再會！'},
      {t:'flag', k:'ch', v:1},
      {t:'say', who:'', text:'（前往余杭鎮西側碼頭，乘船前往仙靈島吧。）'},
    ], else:[
      {t:'say', who:'酒劍仙', text:'嗝……好酒，好酒。少年郎，莫貪杯，快去辦你的正事。'},
    ]},
  ],

  // ── 李大娘臥病／痊癒後對話（inn2 NPC aunt） ──
  evt_aunt_sick: [
    {t:'if', k:'ch', op:'>=', v:5, then:[
      {t:'say', who:'李大娘', text:'托那位仙島姑娘的福，嬸嬸全好了。你呀，放心去闖蕩吧。'},
      {t:'say', who:'李逍遙', text:'嬸嬸您歇著，店裡的事別操勞，我去去就回。'},
    ], else:[
      {t:'if', k:'ch', op:'>=', v:1, then:[
        {t:'say', who:'李大娘', text:'咳咳……逍遙，湖上風浪大，別為嬸嬸去冒險，千萬小心……'},
        {t:'say', who:'李逍遙', text:'嬸嬸撐住！仙靈島的靈藥，我一定帶回來！'},
      ], else:[
        {t:'say', who:'李大娘', text:'咳咳……嬸嬸沒事，老毛病罷了。你去忙堂裡的活吧……咳。'},
        {t:'say', who:'李逍遙', text:'什麼老毛病，您都燒糊塗了。別急，我一定想出法子來！'},
      ]},
    ]},
  ],

  // ── ch1→2 余杭碼頭：乘船赴仙靈島（yuhang trigger） ──
  evt_go_island: [
    {t:'if', k:'ch', op:'==', v:1, then:[
      {t:'choice', q:'乘船前往仙靈島？', opts:[
        {txt:'出發', then:[
          {t:'say', who:'李逍遙', text:'仙靈島、仙女、靈藥……嬸嬸，您等著，逍遙去去就回！'},
          {t:'fade'},
          {t:'say', who:'', text:'小舟破霧而行，湖心白茫茫一片，隱約有仙樂飄渺……'},
          {t:'music', id:'island'},
          {t:'entry', map:'island'},
          {t:'flag', k:'ch', v:2},
          {t:'say', who:'李逍遙', text:'這就是仙靈島？好重的霧。島上似有妖物出沒，小心為上。'},
          {t:'say', who:'', text:'（往島中北部的湖畔探索，尋找靈藥的下落吧。）'},
        ]},
        {txt:'再準備一下', then:[
          {t:'say', who:'李逍遙', text:'先去雜貨鋪補些傷藥再走，有備無患。'},
        ]},
      ]},
    ], else:[
      {t:'if', k:'ch', op:'>=', v:4, then:[
        {t:'choice', q:'再訪仙靈島？', opts:[
          {txt:'出發', then:[
            {t:'fade'},
            {t:'music', id:'island'},
            {t:'entry', map:'island'},
            {t:'say', who:'李逍遙', text:'又回到仙靈島了。島上妖物，正好拿來練練劍！'},
          ]},
          {txt:'不了', then:[
            {t:'say', who:'李逍遙', text:'罷了，改日再去。'},
          ]},
        ]},
      ], else:[
        {t:'say', who:'李逍遙', text:'現在不是出海的時候。'},
      ]},
    ]},
  ],

  // ── ch2→3→4 重頭戲：湖畔遇靈兒、水月宮、靈藥與水魔獸（island 橋頭 trigger, cond ch==2） ──
  evt_lake: [
    {t:'if', k:'ch', op:'==', v:2, then:[
      {t:'say', who:'', text:'霧氣散處，湖光瀲灩，蓮葉田田。忽聞水聲輕響——'},
      {t:'sfx', id:'cur'},
      {t:'say', who:'李逍遙', text:'咦？湖裡有人？這荒島之上，怎會……'},
      {t:'say', who:'', text:'月色下，一名白衣少女正在湖中沐浴，青絲如瀑，宛若仙子。'},
      {t:'say', who:'李逍遙', text:'（仙、仙女！師父說的仙女，莫非就是她？）'},
      {t:'wait', ms:600},
      {t:'sfx', id:'cancel'},
      {t:'say', who:'趙靈兒', text:'呀——！是誰？是誰在那裡！'},
      {t:'say', who:'李逍遙', text:'姑娘莫怕！在下李逍遙，是來求藥救人的，絕不是登徒子！'},
      {t:'say', who:'趙靈兒', text:'求藥……？那、那你先轉過身去啦……'},
      {t:'say', who:'', text:'李逍遙連忙背過身去，耳根通紅。'},
      {t:'wait', ms:800},
      {t:'shake'},
      {t:'sfx', id:'hit'},
      {t:'music', id:'boss'},
      {t:'say', who:'', text:'忽然狂風大作，一道人影挾雷霆之勢落在橋頭！'},
      {t:'say', who:'姥姥', text:'好大的膽子！何方狂徒，竟敢偷看我孫女沐浴！'},
      {t:'say', who:'李逍遙', text:'誤會！天大的誤會！老人家，晚輩是為救嬸嬸才上島的——'},
      {t:'say', who:'姥姥', text:'巧言令色！靈兒，退下，看老身拿下這登徒子！'},
      {t:'say', who:'趙靈兒', text:'姥姥且慢！他方才便守禮背身，不像壞人……'},
      {t:'say', who:'姥姥', text:'哼。是人是鬼，到了水月宮一問便知。小子，跟我來！'},
      {t:'fade'},
      {t:'entry', map:'palace'},
      {t:'flag', k:'ch', v:3},
      {t:'music', id:'island'},
      {t:'say', who:'', text:'水月宮中，燭影搖紅。姥姥端坐堂上，目光如炬。'},
      {t:'say', who:'姥姥', text:'李逍遙……嗯，眉目坦蕩，倒不似奸邪之輩。說罷，所求何藥？'},
      {t:'say', who:'李逍遙', text:'家嬸沉痾不起，群醫束手。聽聞島上有靈丹，求姥姥垂憐！'},
      {t:'say', who:'趙靈兒', text:'姥姥，他孤身渡湖、又是一片孝心，就幫幫他嘛。'},
      {t:'say', who:'姥姥', text:'也罷，你與靈兒有緣。這枚靈藥，你且收下。'},
      {t:'sfx', id:'ok'},
      {t:'give', item:'lingyao', n:1},
      {t:'say', who:'姥姥', text:'此藥以千年蓮心煉成，人間百病皆可癒。但老身有一事相託。'},
      {t:'say', who:'姥姥', text:'靈兒自幼困於孤島，未見人世。你帶她出去走走，護她周全。'},
      {t:'say', who:'李逍遙', text:'這……好！有我李大俠在，保管姑娘一根汗毛也少不了！'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥，靈兒往後就跟著你了，你可不許丟下我喔。'},
      {t:'sfx', id:'lvup'},
      {t:'join', who:'linger'},
      {t:'wait', ms:500},
      {t:'shake'},
      {t:'sfx', id:'hit'},
      {t:'say', who:'', text:'轟——！宮外水柱沖天，腥風撲面而來！'},
      {t:'say', who:'侍女', text:'不好了！湖底的水魔獸破封而出，朝水月宮來了！'},
      {t:'say', who:'姥姥', text:'孽畜！偏挑此時作亂。你二人先穩住牠，老身佈陣相助！'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥小心，靈兒會水咒，可以助你！'},
      {t:'healall'},
      {t:'music', id:'boss'},
      {t:'wait', ms:400},
      {t:'battle', group:['shuimo'], win:[
        {t:'say', who:'', text:'水魔獸哀嚎一聲，化作漫天水霧，消散在月光裡……'},
      ]},
      {t:'music', id:'island'},
      {t:'sfx', id:'heal'},
      {t:'say', who:'姥姥', text:'好身手。看來把靈兒交給你，老身可以放心了。'},
      {t:'say', who:'姥姥', text:'靈藥須趁早服下，遲則藥性盡失。島南碼頭有船，速回余杭吧。'},
      {t:'say', who:'趙靈兒', text:'姥姥保重身體……靈兒、靈兒會想您的。'},
      {t:'say', who:'姥姥', text:'傻孩子，去吧。人間路遠，莫忘本心。'},
      {t:'fade'},
      {t:'flag', k:'ch', v:4},
      {t:'say', who:'', text:'（前往仙靈島南端碼頭，乘船返回余杭吧。）'},
    ], else:[
      {t:'say', who:'', text:'湖水悠悠，蓮葉依舊，彷彿還映著初遇那晚的月色。'},
    ]},
  ],

  // ── ch>=4 島南碼頭：返回余杭（island trigger） ──
  evt_return: [
    {t:'if', k:'ch', op:'>=', v:4, then:[
      {t:'choice', q:'乘船返回余杭？', opts:[
        {txt:'回余杭', then:[
          {t:'fade'},
          {t:'say', who:'', text:'小舟載著歸心，破霧而返……'},
          {t:'music', id:'town'},
          {t:'entry', map:'yuhang'},
          {t:'if', k:'ch', op:'==', v:4, then:[
            {t:'say', who:'李逍遙', text:'到家了！得趕緊回客棧，把靈藥給嬸嬸服下！'},
          ]},
        ]},
        {txt:'再逛逛', then:[
          {t:'say', who:'趙靈兒', text:'那……再陪靈兒走走嘛。'},
        ]},
      ]},
    ], else:[
      {t:'say', who:'李逍遙', text:'還沒拿到靈藥，怎能空手回去見嬸嬸！'},
    ]},
  ],

  // ── ch4→5 餵藥、嬸嬸痊癒（inn1 auto, cond ch==4 && f_cure==0） ──
  evt_aunt_cured: [
    {t:'if', k:'f_cure', op:'==', v:0, then:[
      {t:'flag', k:'f_cure', v:1},
      {t:'fade'},
      {t:'say', who:'', text:'李逍遙三步併兩步奔上二樓，扶起嬸嬸，餵下靈藥。'},
      {t:'take', item:'lingyao', n:1},
      {t:'sfx', id:'heal'},
      {t:'wait', ms:700},
      {t:'say', who:'', text:'靈藥入腹，暖流遊走周身，李大娘臉上漸漸有了血色……'},
      {t:'say', who:'李大娘', text:'逍遙……嬸嬸覺得渾身輕快，這藥當真神了！'},
      {t:'say', who:'李逍遙', text:'太好了……嗚，嬸嬸，您要是有個三長兩短，我可怎麼辦。'},
      {t:'say', who:'李大娘', text:'傻孩子，哭什麼。咦，這位姑娘是……'},
      {t:'say', who:'趙靈兒', text:'大娘安好，靈兒是逍遙哥哥的……朋友，從仙靈島來的。'},
      {t:'say', who:'李大娘', text:'好俊俏的姑娘！逍遙，你小子好福氣，可不許欺負人家。'},
      {t:'say', who:'李逍遙', text:'嬸嬸！您說什麼呢……咳。靈兒沒見過世面，我帶她四處走走。'},
      {t:'say', who:'李大娘', text:'去吧去吧。聽說蘇州城頂熱鬧，出東門往東便是，路上小心。'},
      {t:'flag', k:'ch', v:5},
      {t:'say', who:'', text:'（余杭東門已開放，可前往蘇州城。）'},
    ]},
  ],

  // ── ch>=5 余杭東門：前往蘇州（yuhang trigger） ──
  evt_go_suzhou: [
    {t:'if', k:'ch', op:'>=', v:5, then:[
      {t:'choice', q:'前往蘇州城？', opts:[
        {txt:'出發', then:[
          {t:'fade'},
          {t:'say', who:'', text:'曉行夜宿，數日之後，蘇州城門已遙遙在望。'},
          {t:'music', id:'town2'},
          {t:'entry', map:'suzhou'},
          {t:'if', k:'ch', op:'==', v:5, then:[
            {t:'say', who:'趙靈兒', text:'哇，好熱鬧呀！逍遙哥哥，城北圍了好多人，在做什麼呢？'},
            {t:'say', who:'李逍遙', text:'瞧那陣仗……是林家堡比武招親！走，李大俠帶妳開開眼界！'},
          ]},
        ]},
        {txt:'不了', then:[]},
      ]},
    ], else:[
      {t:'say', who:'李逍遙', text:'蘇州路途遙遠，眼下哪有閒工夫遊山玩水。'},
    ]},
  ],

  // ── 林家堡門口護衛（suzhou NPC guard） ──
  evt_linbao_gate: [
    {t:'if', k:'ch', op:'==', v:5, then:[
      {t:'say', who:'護衛', text:'站住！此乃林家堡。比武招親重地，閒人……咦，你是來打擂的？'},
      {t:'say', who:'李逍遙', text:'比武招親？嘿，比武我有興趣，招親嘛……再說再說。'},
      {t:'say', who:'護衛', text:'口氣不小！我家大小姐林月如劍法無雙，多少好漢被打下擂台。'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥，比武……會不會受傷呀？'},
      {t:'choice', q:'進入林家堡？', opts:[
        {txt:'進去', then:[
          {t:'sfx', id:'door'},
          {t:'fade'},
          {t:'entry', map:'linbao'},
        ]},
        {txt:'先不進去', then:[
          {t:'say', who:'護衛', text:'想清楚再來！我家小姐的劍，可不長眼。'},
        ]},
      ]},
    ], else:[
      {t:'if', k:'ch', op:'>=', v:6, then:[
        {t:'say', who:'護衛', text:'是姑爺……呃不，是李少俠！小的有眼不識泰山，裡邊請！'},
        {t:'choice', q:'進入林家堡？', opts:[
          {txt:'進去', then:[
            {t:'sfx', id:'door'},
            {t:'fade'},
            {t:'entry', map:'linbao'},
          ]},
          {txt:'不了', then:[]},
        ]},
      ], else:[
        {t:'say', who:'護衛', text:'林家堡重地，閒雜人等莫近！'},
      ]},
    ]},
  ],

  // ── ch5→6 比武招親：單挑林月如（linbao NPC lintiannan） ──
  evt_bibu: [
    {t:'if', k:'ch', op:'==', v:5, then:[
      {t:'say', who:'林天南', text:'哪來的毛頭小子，也敢踏進我林家堡的演武廳？'},
      {t:'say', who:'李逍遙', text:'在下李逍遙，余杭人士。聽聞貴府比武招親，特來領教。'},
      {t:'say', who:'林天南', text:'哼，老夫乃南武林盟主。敗在小女劍下的好漢，沒有一百也有八十。'},
      {t:'face', id:'yueru_npc', dir:'down'},
      {t:'say', who:'林月如', text:'爹，又來一個不知天高地厚的。瞧他細皮嫩肉，一招就倒吧？'},
      {t:'say', who:'李逍遙', text:'這位姑娘好大的口氣。比武比的是劍，又不是嘴皮子。'},
      {t:'say', who:'林月如', text:'好哇，你敢嗆本小姐？上台上台！打趴了可別哭鼻子！'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥小心一點喔，靈兒在台下幫你打氣。'},
      {t:'choice', q:'與林月如比武？', opts:[
        {txt:'上台應戰', then:[
          {t:'say', who:'林天南', text:'規矩：點到為止，單打獨鬥，旁人不得插手。——開始！'},
          {t:'healall'},
          {t:'music', id:'boss'},
          {t:'sfx', id:'hit'},
          {t:'battle', group:['yueru_e'], solo:'xiaoyao',
            win:[
              {t:'music', id:'town2'},
              {t:'say', who:'', text:'劍光交錯數十回合，林月如腳下一個踉蹌，長劍脫手！'},
              {t:'say', who:'林月如', text:'不算！方才本小姐腳滑，再來一次！'},
              {t:'say', who:'林天南', text:'月如！輸了便是輸了，我林家的人豈可言而無信！'},
              {t:'say', who:'林月如', text:'可是爹……好嘛好嘛。喂，李逍遙，算你有兩下子，勉強服你。'},
              {t:'say', who:'李逍遙', text:'承讓承讓。呃，至於招親之事……是不是可以從長計議？'},
              {t:'say', who:'林月如', text:'想得美！比武歸比武，本小姐偏要跟著你，看你有多大能耐！'},
              {t:'sfx', id:'lvup'},
              {t:'join', who:'yueru'},
              {t:'flag', k:'ch', v:6},
              {t:'say', who:'林天南', text:'胡鬧！罷了罷了……天色不早，都出去，老夫要靜一靜！'},
              {t:'say', who:'趙靈兒', text:'月如姊姊，往後請多多指教。'},
              {t:'say', who:'林月如', text:'嗯，你這丫頭倒乖巧。走吧，先回城裡的悅來客棧歇腳！'},
              {t:'say', who:'', text:'（回蘇州城的悅來客棧休息吧。）'},
            ],
            lose:[
              {t:'music', id:'town2'},
              {t:'say', who:'林月如', text:'哼哼，就這點本事也敢上台？回家再練十年吧！'},
              {t:'say', who:'趙靈兒', text:'逍遙哥哥沒事吧？別灰心，調息一下，我們再試試。'},
              {t:'say', who:'李逍遙', text:'好厲害的劍……不過李大俠我越挫越勇，等著瞧！'},
              {t:'healall'},
              {t:'stop'},
            ],
          },
        ]},
        {txt:'先做準備', then:[
          {t:'say', who:'林月如', text:'怎麼，怕了？哼，膽小鬼。'},
        ]},
      ]},
    ], else:[
      {t:'if', k:'ch', op:'>=', v:6, then:[
        {t:'say', who:'林天南', text:'月如那丫頭，就託付給你了。若敢欺負她，天涯海角老夫也饒不了你！'},
        {t:'say', who:'李逍遙', text:'（這老爺子，嘴硬心軟……）盟主放心，晚輩省得。'},
      ], else:[
        {t:'say', who:'林天南', text:'演武廳重地，閒人莫入。'},
      ]},
    ]},
  ],

  // ── ch6→7 悅來客棧：夜襲擄人／平時付費休息（suzinn NPC innkeep） ──
  evt_suzinn: [
    {t:'if', k:'ch', op:'==', v:6, then:[
      {t:'say', who:'客棧老闆', text:'三位客官裡邊請！上房兩間，熱水現成的。'},
      {t:'say', who:'林月如', text:'走了一天，累死本小姐了。趕緊的，先睡個好覺！'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥，月如姊姊，晚安。'},
      {t:'fade'},
      {t:'rest'},
      {t:'wait', ms:700},
      {t:'music', id:'sad'},
      {t:'say', who:'', text:'夜半三更，忽聞窗欞輕響——'},
      {t:'sfx', id:'hit'},
      {t:'shake'},
      {t:'say', who:'趙靈兒', text:'唔……逍遙哥哥……救我——！'},
      {t:'say', who:'李逍遙', text:'靈兒？！靈兒——！'},
      {t:'fade'},
      {t:'say', who:'', text:'房中濃煙未散，黑衣人挾著靈兒破窗而去，只留下拜月教的符咒。'},
      {t:'leave', who:'linger'},
      {t:'say', who:'林月如', text:'拜月教！這群邪魔歪道，竟敢在本小姐眼皮底下擄人！'},
      {t:'say', who:'客棧老闆', text:'客官恕罪！方才小的瞧見，那夥人往城南鎖妖塔的方向去了！'},
      {t:'say', who:'李逍遙', text:'鎖妖塔……靈兒等著，就算上刀山下火海，我也要救妳回來！'},
      {t:'say', who:'林月如', text:'算我一份！敢動我們的人，本小姐定要拜月教好看！'},
      {t:'flag', k:'ch', v:7},
      {t:'music', id:'town2'},
      {t:'say', who:'', text:'（出蘇州南門，前往鎖妖塔救人！）'},
    ], else:[
      {t:'choice', q:'住店一晚五十文，客官打尖還是住店？', opts:[
        {txt:'住店（50文）', then:[
          {t:'if', k:'gold', op:'>=', v:50, then:[
            {t:'gold', n:-50},
            {t:'sfx', id:'gold'},
            {t:'say', who:'客棧老闆', text:'好嘞！客官樓上請，被褥都是今早新曬的。'},
            {t:'rest'},
          ], else:[
            {t:'say', who:'客棧老闆', text:'哎喲客官，您這錢袋比臉還乾淨，小店可不興賒帳！'},
            {t:'say', who:'李逍遙', text:'嘿，老闆好生勢利……罷了，李大俠風餐露宿慣了！'},
          ]},
        ]},
        {txt:'不了', then:[
          {t:'say', who:'客棧老闆', text:'客官慢走，下回再來！'},
        ]},
      ]},
    ]},
  ],

  // ── ch>=7 蘇州南門：前往鎖妖塔（suzhou trigger） ──
  evt_go_tower: [
    {t:'if', k:'ch', op:'>=', v:7, then:[
      {t:'choice', q:'前往鎖妖塔？', opts:[
        {txt:'出發', then:[
          {t:'if', k:'ch', op:'==', v:7, then:[
            {t:'say', who:'林月如', text:'鎖妖塔凶名在外，群妖盤踞。喂，李逍遙，可別拖本小姐後腿。'},
            {t:'say', who:'李逍遙', text:'彼此彼此。靈兒還在塔裡等我們——走！'},
          ]},
          {t:'fade'},
          {t:'music', id:'tower'},
          {t:'entry', map:'tower1'},
          {t:'say', who:'', text:'塔內陰風陣陣，鎖鏈聲自高處隱隱傳來……'},
        ]},
        {txt:'再準備', then:[
          {t:'say', who:'林月如', text:'磨磨蹭蹭的！買藥要快，靈兒還等著我們呢。'},
        ]},
      ]},
    ], else:[
      {t:'say', who:'李逍遙', text:'南門外便是鎖妖塔，妖氣沖天，沒事還是別靠近為妙。'},
    ]},
  ],

  // ── ch7→8 中盤轉折：塔頂決戰拜月分身、救回靈兒、南下白河村（tower3 trigger, cond ch==7） ──
  evt_tower_top: [
    {t:'if', k:'ch', op:'==', v:7, then:[
      {t:'say', who:'', text:'塔頂罡風怒號。祭壇之上，靈兒被鎖鏈縛住，氣息微弱。'},
      {t:'say', who:'李逍遙', text:'靈兒！我來了！'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥……不要過來，有埋伏……'},
      {t:'sfx', id:'hit'},
      {t:'say', who:'拜月教徒', text:'嘿嘿，果然來了。教主有令——來者，殺無赦！'},
      {t:'say', who:'林月如', text:'就憑你們這些蝦兵蟹將？看劍！'},
      {t:'shake'},
      {t:'battle', group:['bandit','bandit'], win:[
        {t:'say', who:'林月如', text:'哼，不堪一擊！'},
      ]},
      {t:'wait', ms:500},
      {t:'shake'},
      {t:'sfx', id:'magic'},
      {t:'music', id:'boss'},
      {t:'say', who:'', text:'黑霧翻湧，一名月袍身影自祭壇後緩緩現身，眸光森冷。'},
      {t:'say', who:'拜月教主', text:'李逍遙……為了一個女子，闖我法壇、壞我大事。痴兒。'},
      {t:'say', who:'李逍遙', text:'少廢話！擄走靈兒拿她作邪法祭品，今日定要你血債血償！'},
      {t:'say', who:'拜月教主', text:'女媧後人之血，乃通天之鑰。世人愚昧，本座不過順天而行。'},
      {t:'say', who:'林月如', text:'歪理一堆！李逍遙，別跟他囉嗦，打就是了！'},
      {t:'say', who:'拜月教主', text:'螳臂擋車。也罷——本座便送你們一程！'},
      {t:'shake'},
      {t:'wait', ms:400},
      {t:'battle', group:['baiyue'], win:[
        {t:'say', who:'', text:'拜月教主踉蹌後退，黑霧潰散，化作點點月光湮滅……'},
      ]},
      {t:'say', who:'拜月教主', text:'呵……呵呵……天命如此，豈是你等……所能逆轉……'},
      {t:'sfx', id:'magic'},
      {t:'wait', ms:700},
      {t:'fade'},
      {t:'say', who:'', text:'鎖鏈應聲而斷，李逍遙飛身上前，接住墜落的靈兒。'},
      {t:'sfx', id:'heal'},
      {t:'join', who:'linger'},
      {t:'healall'},
      {t:'say', who:'趙靈兒', text:'逍遙哥哥……靈兒就知道，你一定會來救我的。'},
      {t:'say', who:'李逍遙', text:'傻丫頭，說好要護妳周全，李大俠豈能食言。讓妳受苦了。'},
      {t:'say', who:'林月如', text:'喂喂，還有本小姐呢！沒有我一路開道，他早被妖怪啃光了。'},
      {t:'say', who:'趙靈兒', text:'嗯！謝謝月如姊姊。往後我們三個，要永遠在一起喔。'},
      {t:'say', who:'李逍遙', text:'走吧，回家。嬸嬸的酒菜、師父的酒，都還等著呢。'},
      {t:'music', id:'ending'},
      {t:'fade'},
      {t:'flag', k:'ch', v:8},
      {t:'ending', lines:[
        '拜月教主既滅，鎖妖塔妖氛漸散。',
        '三人攜手下塔，月色灑滿江南。',
        '',
        '李逍遙回到余杭，重開客棧，',
        '只是櫃台後多了兩雙筷子、一壺好酒。',
        '趙靈兒初嘗人間煙火，笑靨如花；',
        '林月如嘴上嫌棄，劍卻始終佩在身側。',
        '',
        '酒劍仙雲遊再過余杭，醉後大笑：',
        '「劍是死的，心是活的——好徒兒，不負俠義。」',
        '',
        '既不回頭，何必不忘。',
        '既然無緣，何須誓言。',
        '',
        '──製作名單──',
        '劇本　　　　余杭客棧說書人',
        '武術指導　　林家堡演武廳',
        '特技演出　　水魔獸（無替身）',
        '酒水贊助　　酒劍仙',
        '特別感謝　　所有仙劍奇俠傳的同好',
        '',
        '-劇終-',
        '',
        '感謝遊玩',
      ]},
    ], else:[
      {t:'say', who:'', text:'祭壇空寂，唯有塔外風聲獵獵。'},
    ]},
  ],

};
