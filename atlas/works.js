'use strict';

// The points are curatorial choices, never EXIF or shooting locations.
// Bilingual display names follow character records. Original files and approvals stay private.
const atlasWorks = [
  {
    // Mexcaltitán represents the legendary Aztlán. Its identification with Aztlán is unproven.
    landing: { region: ['墨西哥', 'Mexico'], place: ['梅斯卡尔蒂坦岛', 'Mexcaltitán Island'] },
    "culture":"mexica","weather":{"kind":"rain","rgb":[105,182,196]},"score":["雨落石阶","Rain on Stone"],
    hd: [[14993,6380],[14993,6380]],
    id: 4, name: ['特拉洛克', 'Tlaloc'], credit: false, lat: 21.90567, lon: -105.47496,
    frames: ['14055-01', '14055-02'],
    text: ['阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。', 'Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun.']
  },
  {
    // Tomb KV62 in Egypt's Valley of the Kings, near Luxor.
    landing: { region: ['埃及', 'Egypt'], place: ['帝王谷', 'Valley of the Kings'] },
    "culture":"nile","weather":{"kind":"sand","rgb":[233,181,103]},"score":["风过金城","Wind over Gold"],
    hd: [[14993,6380]],
    id: 8, name: ['图坦卡蒙', 'Tutankhamun'], credit: false, lat: 25.74029, lon: 32.6013,
    frames: ['14056-03'],
    text: ['古埃及新王国时期第十八王朝的第十二位法老', 'The twelfth pharaoh of the Eighteenth Dynasty during the New Kingdom of ancient Egypt']
  },
  {
    // Tell Eridu, southern Iraq, table 4.1: https://whc.unesco.org/document/169033#page=146
    landing: { region: ['美索不达米亚', 'Mesopotamia'], place: ['冥界', 'The Underworld'] },
    "culture":"sumer","weather":{"kind":"wisp","rgb":[147,211,231]},"score":["七门之下","Beneath the Seventh Gate"],
    hd: [[14993,6380]],
    id: 7, name: ['埃列什基伽勒', 'Ereshkigal'], credit: false, lat: 30.816944, lon: 45.995833,
    frames: ['14056-02'], breakAfter: '。',
    text: ['美索不达米亚的土著神。冥界的女主人，死与亡灵的支配者。', 'A goddess native to Mesopotamia. Mistress of the underworld, she rules over death and the spirits of the dead.']
  },
  {
    // Central Crete, the island chosen for this scene.
    landing: { region: ['希腊', 'Greece'], place: ['克里特岛', 'Crete'] },
    "culture":"hellas","weather":{"kind":"ember","rgb":[255,120,59]},"score":["逆潮者","Against the Tide"],
    hd: [[14993,6380]],
    id: 5, name: ['凯尼斯', 'Caenis'], credit: false, lat: 35.1667, lon: 25,
    frames: ['14055-03'],
    text: ['希腊神话中登场的战士与僭主。作为阿耳戈船英雄之一，与众多英雄共同展开了冒险。', 'A warrior and tyrant in Greek mythology. As one of the Argonauts, Caenis sailed aboard the Argo alongside many other heroes.']
  },
  {
    "culture":"arthur","weather":{"kind":"snow","rgb":[208,228,248]},"score":["白夜未熄","Daylight Within"],
    hd: [[9588,4080]],
    // Dome Fuji represents the Antarctic interior. The former close-up tile covers a different continent.
    landing: { region: ['南极洲', 'Antarctica'], place: ['内陆冰原', 'Antarctic Plateau'] },
    id: 1, name: ['玛修·基列莱特', 'Mash Kyrielight'], credit: false, lat: -77.316944, lon: 39.703333,
    origin: { kind: 'region', place: ['南极洲 · 南极内陆冰原', 'Antarctic Plateau, Antarctica'] },
    region: false, altitude: 0.592156862745098,
    frames: ['14054-01'],
    text: ['迦勒底局成员——玛修·基列莱特，与从者附体融合后的模样。被称为亚从者。', 'This is Mash Kyrielight, a member of Chaldea, after fusing with a Servant. In this form, she is known as a Demi-Servant.']
  },
  {
    "culture":"rome","weather":{"kind":"gold","rgb":[255,208,116]},"score":["杯中之兽·暗宴","The Private Banquet"],
    landing: { region: ['死海', 'Dead Sea'], place: ['所多玛', 'Sodom'] },
    hd: [[9588,4080]],
    // Mount Sodom by the Dead Sea is a symbolic pin for the legendary city.
    id: 6, name: ['所多玛之兽／德拉科', 'Sodom’s Beast / Draco'], credit: false, lat: 31.09215, lon: 35.38278,
    frames: ['14056-01'],
    text: ['由“堕落”之理而生之物。\n据说在一个时代中繁荣到抵达了巅峰境地的都市走向腐坏之时，她就会为了品味那份恶性而现身。\n其名为索多玛之兽。', 'A being born of the principle of “Depravity.”\nIt is said that when the most prosperous city of an age begins to decay, she appears to savor its wickedness.\nHer name is the Beast of Sodom.']
  },
  {
    "culture":"lorraine","weather":{"kind":"dawn","rgb":[255,226,175]},"score":["残垣祷歌","A Prayer at the Broken Wall"],
    landing: { region: ['法国', 'France'], place: ['卢瓦尔河谷', 'Loire Valley'] },
    hd: [[9400,4000],[9400,4000]],
    // Joan of Arc monument, Place du Martroi, Orléans, Loire Valley.
    id: 9, name: ['贞德', 'Jeanne d’Arc'], credit: false, lat: 47.90246, lon: 1.90384,
    frames: ['14057-01', '14057-02'],
    text: ['将奥尔良从百年战争中解放出来的法国女英雄。天主教圣女。\n作为被圣杯战争本身所召唤的英灵，有着正确管理圣杯战争的职责。', 'The French heroine who liberated Orléans during the Hundred Years’ War. A saint of the Catholic Church.\nAs a Heroic Spirit summoned by the Holy Grail War itself, she is charged with ensuring that the war is conducted according to its rules.']
  },
  {
    "culture":"arthur","weather":{"kind":"shade","rgb":[174,188,221]},"score":["城下之誓","Oath Before the Walls"],
    landing: { region: ['法国', 'France'], place: ['卡姆兰', 'Camlann'] },
    hd: [[9400,4000]],
    // Château de Comper, Brittany. A French Arthurian landmark stands in for Camlann.
    id: 10, name: ['贝德维尔', 'Bedivere'], credit: false, lat: 48.07005, lon: -2.17236,
    frames: ['14057-03'],
    text: ['侍奉亚瑟王的骑士中的一人。最初的圆桌骑士成员，担任宫廷的执事，照看王的日常生活。\n同时也是见证了王的终末的一人。', 'One of the knights who served King Arthur. A founding member of the Knights of the Round Table, he served as steward of the court and attended to the king’s daily needs.\nHe was also among those who witnessed the king’s final moments.']
  }
];

// Generated by tools/atlas/intake.cjs. The original selection above stays hand-curated.
const reviewedWorks = {
  "7": {"frames": ["14056-02","0007-02","0007-03"], "hd": [[14993,6380],[9588,4080],[9588,4080]], "motion": false},
  "1": {"frames": ["14054-01","0001-02","0001-03","0001-04","0001-05"], "hd": [[9588,4080],[9588,4080],[9588,4080],[9588,4080],[9588,4080]], "motion": false},
  "4": {
    "landing": {
      "region": [
        "墨西哥",
        "Mexico"
      ],
      "place": [
        "梅斯卡尔蒂坦岛",
        "Mexcaltitán Island"
      ]
    },
    "culture": "mexica",
    "weather": {
      "kind": "rain",
      "rgb": [
        105,
        182,
        196
      ]
    },
    "score": [
      "雨落石阶",
      "Rain on Stone"
    ],
    "hd": [
      [
        14993,
        6380
      ],
      [
        14993,
        6380
      ]
    ],
    "id": 4,
    "name": [
      "特拉洛克",
      "Tlaloc"
    ],
    "credit": false,
    "lat": 21.90567,
    "lon": -105.47496,
    "frames": [
      "14055-01",
      "14055-02"
    ],
    "text": [
      "阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。",
      "Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun."
    ],
    "origin": {
      "kind": "symbolic",
      "place": [
        "墨西哥 · 梅斯卡尔蒂坦岛",
        "Mexcaltitán, Mexico"
      ]
    },
    "motion": true
  },
  "8": {
    "landing": {
      "region": [
        "埃及",
        "Egypt"
      ],
      "place": [
        "帝王谷",
        "Valley of the Kings"
      ]
    },
    "culture": "nile",
    "weather": {
      "kind": "sand",
      "rgb": [
        233,
        181,
        103
      ]
    },
    "score": [
      "风过金城",
      "Wind over Gold"
    ],
    "hd": [
      [
        14993,
        6380
      ]
    ],
    "id": 8,
    "name": [
      "图坦卡蒙",
      "Tutankhamun"
    ],
    "credit": false,
    "lat": 25.74029,
    "lon": 32.6013,
    "frames": [
      "14056-03"
    ],
    "text": [
      "古埃及新王国时期第十八王朝的第十二位法老",
      "The twelfth pharaoh of the Eighteenth Dynasty during the New Kingdom of ancient Egypt"
    ],
    "origin": {
      "kind": "site",
      "place": [
        "埃及 · 帝王谷 KV62",
        "KV62, Valley of the Kings, Egypt"
      ]
    },
    "motion": true
  },
  "9": {
    "culture": "lorraine",
    "weather": {
      "kind": "dawn",
      "rgb": [
        255,
        226,
        175
      ]
    },
    "score": [
      "残垣祷歌",
      "A Prayer at the Broken Wall"
    ],
    "landing": {
      "region": [
        "法国",
        "France"
      ],
      "place": [
        "卢瓦尔河谷",
        "Loire Valley"
      ]
    },
    "hd": [
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ],
      [
        9588,
        4080
      ],
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ]
    ],
    "id": 9,
    "name": [
      "贞德",
      "Jeanne d’Arc"
    ],
    "credit": false,
    "lat": 47.90246,
    "lon": 1.90384,
    "frames": [
      "14057-01",
      "14057-02",
      "0009-03",
      "0009-04",
      "0009-05"
    ],
    "text": [
      "将奥尔良从百年战争中解放出来的法国女英雄。天主教圣女。\n作为被圣杯战争本身所召唤的英灵，有着正确管理圣杯战争的职责。",
      "The French heroine who liberated Orléans during the Hundred Years’ War. A saint of the Catholic Church.\nAs a Heroic Spirit summoned by the Holy Grail War itself, she is charged with ensuring that the war is conducted according to its rules."
    ],
    "motion": false
  }
};
for (const work of atlasWorks) Object.assign(work,reviewedWorks[work.id]);
const importedWorks = [
  {
    "id": 11,
    "name": [
      "迦摩",
      "Kama"
    ],
    "text": [
      "迦摩提婆，是印度神话中的爱神。原本是男性神。以似曾相识的某位少女作为凭依之躯现界。据说这与少女原本的特异性，以及同样身为拟似从者的另一个女神的存在有关。传说其拥有用甘蔗做成的弓与用鲜花装饰的箭，能唤醒被射中之人的情欲。",
      "Kamadeva is the god of love in Indian mythology. Originally a male deity, Kama manifests in the body of a strangely familiar girl. It is said that this has something to do with the girl’s unusual nature and the presence of another goddess who is also a Pseudo-Servant. According to legend, Kama carries a bow of sugarcane and arrows adorned with flowers that awaken desire in anyone they strike."
    ],
    "lat": 26.31972,
    "lon": 91.74083,
    "origin": {
      "kind": "region",
      "place": [
        "印度阿萨姆邦 · 马丹卡姆德夫遗址",
        "Madan Kamdev, Assam, India"
      ]
    },
    "credit": false,
    "frames": [
      "0011-01"
    ],
    "landing": {
      "region": [
        "印度",
        "India"
      ],
      "place": [
        "马丹卡姆德夫",
        "Madan Kamdev"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9588,
        4080
      ]
    ],
    "motion": true,
    "culture": "assam",
    "weather": {
      "kind": "dawn",
      "rgb": [
        244,
        208,
        197
      ]
    },
    "altitude": 0.011764705882352941,
    "score": [
      "莲间一息",
      "A Breath Among Lotuses"
    ]
  },
  {
    "id": 12,
    "name": [
      "莫德雷德",
      "Mordred"
    ],
    "text": [
      "莫德雷德是圆桌骑士的成员之一、也是亚瑟王的嫡子。\n同时也是在剑栏之丘将亚瑟王杀死——为传说画上句点的叛逆之骑士。",
      "Mordred is a Knight of the Round Table and King Arthur’s legitimate son.\nOn the Hill of Camlann, the Knight of Treachery slew Arthur and brought the legend to a close."
    ],
    "lat": 50.6386,
    "lon": -4.6753,
    "origin": {
      "kind": "region",
      "place": [
        "英国康沃尔 · 卡梅尔河畔",
        "River Camel, Cornwall, England"
      ]
    },
    "credit": false,
    "frames": [
      "0012-01"
    ],
    "landing": {
      "region": [
        "英国 · 康沃尔",
        "Cornwall, England"
      ],
      "place": [
        "卡梅尔河畔",
        "River Camel"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9400,
        4000
      ]
    ],
    "score": [
      "王不曾唤我",
      "The King Never Called My Name"
    ],
    "culture": "arthur",
    "weather": {
      "kind": "dust",
      "rgb": [
        231,
        208,
        178
      ]
    },
    "altitude": 0.023529411764705882
  },
  {
    "id": 13,
    "name": [
      "阿尔托莉雅·潘德拉贡",
      "Altria Pendragon"
    ],
    "text": [
      "在不列颠的传说里，亚瑟王曾召集各地的王侯，在卡尔利昂共度圣灵降临节。",
      "In Arthurian legend, kings and princes gathered at Caerleon for the feast of Pentecost."
    ],
    "lat": 51.6081,
    "lon": -2.957,
    "origin": {
      "kind": "region",
      "place": [
        "英国威尔士 · 卡尔利昂",
        "Caerleon, Wales, UK"
      ]
    },
    "credit": false,
    "frames": [
      "0013-01",
      "0013-02"
    ],
    "landing": {
      "region": [
        "英国 · 威尔士",
        "Wales, UK"
      ],
      "place": [
        "卡尔利昂",
        "Caerleon"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ],
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ]
    ],
    "score": [
      "风替我加冕",
      "Crowned by the Wind"
    ],
    "culture": "arthur",
    "weather": {
      "kind": "dust",
      "rgb": [
        240,
        222,
        185
      ]
    },
    "altitude": 0.00392156862745098
  }
];
atlasWorks.push(...importedWorks);

if (typeof module !== 'undefined') module.exports = atlasWorks;
