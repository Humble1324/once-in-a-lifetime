import { SCENES, endingItems as classicEndingItems } from './story.js';

const openAirCinema = {
  age: 21, season: '夏', place: '老街 · 露天放映场', art: 'town',
  title: '白床单上的电影',
  intro: c => (c[0] === 1 ? '阿远在那张站口合照背面画了地址。' : '阿远托人捎来一张手画的地图。') +
    '你找过去，他正往院墙上挂白床单。今晚放无声片，纸上的对白要有人念；后排几个孩子踮起脚，也只看得见大人的背。',
  question: '离开场还早，你接哪份活儿？',
  choices: [
    {
      label: '坐到幕边念对白', detail: '接过纸条，先试一试两个人的声音。', object: '标着换气处的对白纸',
      outcome: () => '你第一次把男主角念成了老太太。全院都笑，你也笑了，索性给老太太配了个粗嗓门。散场时，有个小孩特意绕到幕后看你有几张嘴。',
    },
    {
      label: '给后排搭个看台', detail: '借来矮凳和长板，请孩子们试坐。', object: '画着五个脚印的木板样图',
      outcome: () => '五双布鞋排在木板上。电影散场，你伸手去抬，才看见最小的那个趴在板上，一笔一画描下他们的鞋印。你找张纸，把它们也描了一份。',
    },
  ],
};

const puppetRehearsal = {
  age: 36, season: '夏', place: '家中 · 阳台小戏台', art: 'home',
  title: '谁来让屋里下雨',
  intro: c => (c[4] === 1 ? '小满还会学你念狐狸的声音。' : '小满自己学会了给纸狐狸配音。') +
    '周末她要在阳台演木偶戏。彩排时，狐狸的腿直挺挺的，雨听上去也跟倒豆子一样。她把台前台后两个位置都空给你挑。',
  question: '这一次，你想站在戏台哪边？',
  choices: [
    {
      label: '让纸狐狸弯弯膝盖', detail: '坐到台前，和小满一起穿两颗扣子。', object: '一条折了两道的纸狐狸腿',
      outcome: () => '穿线的时候，小满把一条腿装反了。狐狸走起来一瘸一拐，她临时改了台词，问第一排谁肯借它一根拐杖。三把小勺子立刻递了上来。',
    },
    {
      label: '给她试出一场雨', detail: '躲到幕后，把一把米倒进竹筛里。', object: '装着一小把米的火柴盒',
      outcome: () => '筛子平着转是毛毛雨，斜过来就是一场急雨。演完了，一个邻居还站在窗边找伞。小满把道具米装进火柴盒，写上了“天气”。',
    },
  ],
};

const curtainCall = {
  age: 50, season: '秋', place: '故乡 · 旧礼堂', art: 'town',
  title: '拆幕布的星期天',
  intro: c => (c[6] === 1 ? '十年前小满谢幕的那间礼堂，' : '小满小时候演过戏的那间礼堂，') +
    '下个月要改成图书室。她带你来帮忙。试灯时，从前看场子的周伯在幕布边站了好久，说原来这里看得清每一排。',
  question: '灯还亮着，要留一点什么？',
  choices: [
    {
      label: '请周伯上台说几句', detail: '把话筒递给他，你和小满坐到第一排。', object: '小满录下的一段谢幕声',
      outcome: () => '周伯清了清嗓子，开口还是那句“散场请往两边走”。你们照着做了，走到后门又折回去给他鼓掌。他鞠了一躬，脸被幕布映得通红。',
    },
    {
      label: '把幕布缝成书袋', detail: '借来大剪刀，给新图书室留几块布。', object: '红幕布缝的一只书袋',
      outcome: () => '小满在每只袋子角上绣了一排座位号。周伯挑了“六排三座”，说当年他认识的人来得晚，总爱窝在那里。现在装两本书刚好。',
    },
  ],
};

// Both the original miniatures and these new episodes can precede this send-off.
const sendOff = {
  ...SCENES[9],
  choices: [
    {
      ...SCENES[9].choices[0],
      outcome: () => '小满扣上盖，听见筷子在里面叮地碰了一声。她把饭盒又打开，分了一只煎饺给你。两个人站在检票口，一人吃了一口。',
    },
    {
      ...SCENES[9].choices[1],
      outcome: () => '小满在封底写上家里的地址。她说其实倒着都背得出来，可写下来，寄东西的时候就像有人在纸那头接一下。',
    },
  ],
};

function sceneAt(index, choices) {
  if (index === 1 && choices[0] === 1) return openAirCinema;
  if (index === 5 && choices[4] === 1) return puppetRehearsal;
  if (index === 8 && choices[6] === 1) return curtainCall;
  if (index === 9) return sendOff;
  return SCENES[index];
}

function endingItems(choices, sceneAtPlayed = index => sceneAt(index, choices)) {
  const items = classicEndingItems(choices);
  if (sceneAtPlayed(5) === puppetRehearsal) {
    items[0] = choices[5] === 0
      ? { name: '折过的纸狐狸腿', description: '折痕处的纸已经白了。小满用一只旧纽扣又给狐狸接上膝盖，往桌上一牵线，它还是当年那副一瘸一拐的样子。' }
      : { name: '写着“天气”的火柴盒', description: '一小把米在盒子里沙沙响。你把它放在耳边听，小满隔着半间屋子就猜出来：“那天阳台上又下雨啦？”' };
  } else if (choices[5] === 1 && choices[1] === 1 && sceneAtPlayed(1) === openAirCinema) {
    items[0] = { name: '小巷的照片', description: '照片里有你和阿远的自行车。你把它夹在那张露天影院的看台样图里，五个小脚印刚好沿着巷子排开。' };
  }
  return items;
}

export const woodStory = {
  id: 'wood', name: '木屑里的春秋', cover: 'station',
  blurb: '一双做家具的手，怎样记住父亲、女儿和第一个徒弟？',
  chapters: ['初次离家', '日子渐满', '身边的人', '岁月归处'],
  ages: SCENES.map(scene => scene.age),
  sceneAt, endingItems,
  closing: c => c[11] === 0
    ? '你把钥匙交了出去。明早，接班的人会先读到你留在尺子底下的那张字条。'
    : '你把椅子挪到窗边。明早醒来时，可以再多坐一会儿。',
};
