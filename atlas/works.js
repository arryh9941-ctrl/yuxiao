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
    id: 1, name: ['玛修·基列莱特', 'Mash Kyrielight'], year: 2026, lat: -77.316944, lon: 39.703333,
    origin: { kind: 'region', place: ['南极洲 · 南极内陆冰原', 'Antarctic Plateau, Antarctica'] },
    region: false, altitude: 0.592156862745098,
    frames: ['14054-01'],
    text: ['雪地里留下了一道长长的暗影。她靠着盾，低头看向脚边，远处是一片黑色的水面。', 'A long shadow falls across the snow. Resting against her shield, she lowers her eyes. Beyond the rocks, the water is almost black.']
  },
  {
    "culture":"rome","weather":{"kind":"gold","rgb":[255,208,116]},"score":["杯中之兽·暗宴","The Private Banquet"],
    landing: { region: ['死海', 'Dead Sea'], place: ['所多玛', 'Sodom'] },
    hd: [[9588,4080]],
    // Mount Sodom by the Dead Sea is a symbolic pin for the legendary city.
    id: 6, name: ['所多玛之兽／德拉科', 'Sodom’s Beast / Draco'], year: 2025, lat: 31.09215, lon: 35.38278,
    frames: ['14056-01'],
    text: ['宝箱敞开，红衣人举起金杯。光从画面上方落下，在王冠、杯沿和散落的金饰间跳动。', 'The chests lie open. A figure in red raises a goblet. Light dances across the crown, the rim of the cup and the scattered gold.']
  },
  {
    "culture":"lorraine","weather":{"kind":"dawn","rgb":[255,226,175]},"score":["残垣祷歌","A Prayer at the Broken Wall"],
    landing: { region: ['法国', 'France'], place: ['卢瓦尔河谷', 'Loire Valley'] },
    hd: [[9400,4000],[9400,4000]],
    // Joan of Arc monument, Place du Martroi, Orléans, Loire Valley.
    id: 9, name: ['贞德', 'Jeanne d’Arc'], year: 2024, lat: 47.90246, lon: 1.90384,
    frames: ['14057-01', '14057-02'],
    text: ['银甲一层层排开，她在人群里回头。越过长旗，晨光中的骑队正穿过残破的城墙。', 'She turns among the ranks of silver armour. Beyond the trailing banner, the riders pass through a ruined wall in the morning light.']
  },
  {
    "culture":"arthur","weather":{"kind":"shade","rgb":[174,188,221]},"score":["城下之誓","Oath Before the Walls"],
    landing: { region: ['法国', 'France'], place: ['卡姆兰', 'Camlann'] },
    hd: [[9400,4000]],
    // Château de Comper, Brittany. A French Arthurian landmark stands in for Camlann.
    id: 10, name: ['贝德维尔', 'Bedivere'], year: 2025, lat: 48.07005, lon: -2.17236,
    frames: ['14057-03'],
    text: ['从两面盾牌间望过去，骑士迎着人群抬头。前景被压暗，只留一道光落在银发和铠甲上。', 'Through a gap between shields, a knight looks up. The foreground falls into shadow, leaving a single shaft of light on silver hair and armour.']
  }
];

// Generated by tools/atlas/intake.cjs. The original selection above stays hand-curated.
const reviewedWorks = {
  "4": {
    "id": 4,
    "name": [
      "特拉洛克",
      "Tlaloc"
    ],
    "text": [
      "阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。",
      "Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun."
    ],
    "lat": 21.90567,
    "lon": -105.47496,
    "origin": {
      "kind": "symbolic",
      "place": [
        "墨西哥 · 梅斯卡尔蒂坦岛",
        "Mexcaltitán, Mexico"
      ]
    },
    "credit": false,
    "frames": [
      "14055-01",
      "14055-02"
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
    "motion": true,
    "score": [
      "雨落石阶",
      "Rain on Stone"
    ],
    "culture": "mexica",
    "weather": {
      "kind": "rain",
      "rgb": [
        105,
        182,
        196
      ]
    }
  },
  "8": {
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
  }
};
for (const work of atlasWorks) Object.assign(work,reviewedWorks[work.id]);
const importedWorks = [];
atlasWorks.push(...importedWorks);

if (typeof module !== 'undefined') module.exports = atlasWorks;
