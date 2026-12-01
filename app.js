import {SCENES, endingItems} from './story.js';
import {newGame, choose, advance, rewrite, closeBook, readSave, writeSave} from './engine.js';
import {setupJournal} from './journal.js';
import {icon} from './icons.js';

const el = id => document.getElementById(id);
const total = SCENES.length;
const formatNumber = n => String(n).padStart(2,'0');
const chapterTitles = ['初次离家','日子渐满','身边的人','岁月归处'];
const chapterNumbers = ['第一章','第二章','第三章','第四章'];
const altText = {
  station:'晨光照在绿皮火车和月台边的长椅上，父子俩在站台等候。',
  town:'小城街边的灯次第亮起，老铺子映着傍晚的霞光。',
  workshop:'暖光照着木工房里的工作台、木料和挂在墙上的工具。',
  home:'黄昏的灯光落在家里的木桌和窗边。'
};
const seasonNames = {春:'春天',夏:'夏天',秋:'秋天',冬:'冬天'};
const pixelDigits = [
 ['01110','11011','11011','11011','11011','11011','01110'],
 ['00110','01110','00110','00110','00110','00110','01111'],
 ['01110','11011','00011','00110','01100','11000','11111'],
 ['11110','00011','00011','01110','00011','00011','11110'],
 ['00011','00111','01111','11011','11111','00011','00011'],
 ['11111','11000','11000','11110','00011','00011','11110'],
 ['01110','11000','11000','11110','11011','11011','01110'],
 ['11111','00011','00110','00110','01100','01100','01100'],
 ['01110','11011','11011','01110','11011','11011','01110'],
 ['01110','11011','11011','01111','00011','00011','01110']
];
function ageGlyph(age) {
  let path = '';
  [...String(age)].forEach((digit,index) => {
    pixelDigits[Number(digit)].forEach((row,y) => {
      [...row].forEach((on,x) => { if(on==='1') path += 'M'+(index*6+x)+' '+y+'h1v1h-1z'; });
    });
  });
  return '<svg aria-hidden="true" viewBox="0 0 11 7" fill="currentColor" shape-rendering="crispEdges"><path d="'+path+'"/></svg><span aria-hidden="true">岁</span><b class="sr-only">'+age+' 岁</b>';
}
let state = readSave();
let saved = true;
let sound = false;
let audio = null;
try { sound = localStorage.getItem('one-regret.sound') === 'on'; } catch { /* optional preference */ }
function tone(type) {
  if(!sound) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if(!Audio) return;
    audio ??= new Audio();
    if(audio.state==='suspended') void audio.resume().catch(()=>{});
    const sequence = type==='write' ? [349.23,440,523.25] : type==='page' ? [392,523.25] : [440,493.88];
    sequence.forEach((freq,i)=>{
      const osc = audio.createOscillator(), gain = audio.createGain();
      const t = audio.currentTime + .072*i;
      osc.type='sine'; osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.055,t+.011);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.18);
      osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t+.19);
    });
  } catch { /* audio is optional */ }
}
function soundButton(){
  const btn=el('sound'), label=sound?'关闭音效':'开启音效';
  btn.innerHTML=icon(sound?'sound':'mute',19);btn.setAttribute('aria-label',label);btn.title=label;btn.setAttribute('aria-pressed',String(sound));
}
function update(next,kind,focus=true){
  if(next===state) return;
  state=next;saved=writeSave(state);tone(kind);render(focus);
}
const journal = setupJournal({
  getState:()=>state,scenes:SCENES,icon,
  onRewrite:index=>update(rewrite(state,index),'write',false),
  onFinish:()=>update(closeBook(state),'page'),
  onRestart:()=>update(newGame(),'page')
});
function currentIndex(){
  const last=state.choices.length-1;
  return state.stage==='choose'?state.choices.length:Math.max(0,last);
}
function renderRoute(index){
  el('journey-count').textContent='已记录 '+state.choices.length+' / '+total;
  const fixed = [0,4,8,total-1];
  el('route').innerHTML=SCENES.map((s,i)=>{
    const active=index===i, past=i<state.choices.length;
    // Keep age labels apart while the current stop travels along the line.
    const label=active || (fixed.includes(i) && Math.abs(index-i)>1);
    const cls='station'+(active?' current':'')+(past?' past':'');
    const text=i===total-1?'退休':s.age+' 岁';
    const desc=s.age+'岁，'+(past?'翻看手记':active?'当前一幕':'尚未到达');
    return '<button type="button" class="'+cls+'" data-stop="'+i+'" aria-label="'+desc+'" title="'+desc+'" '+(active?'aria-current="step" ':'')+(past?'':'disabled')+'><i aria-hidden="true"></i>'+(label?'<span>'+text+'</span>':'')+'</button>';
  }).join('');
}
function options(scene) {
  return '<h2 id="decision-title" tabindex="-1">'+scene.title+'</h2><p class="story-copy">'+scene.intro(state.choices)+'</p><div class="choice-area"><p class="question">'+scene.question+'</p><div class="choices">'+
    scene.choices.map((o,i)=>'<button class="option" data-option="'+i+'"><span class="opt-key" aria-hidden="true">'+(i?'B':'A')+'</span><span class="opt-text"><strong>'+o.label+'</strong><small>'+o.detail+'</small></span></button>').join('')+'</div></div>';
}
function response(scene,index) {
  const item=scene.choices[state.choices[index]];
  return '<h2 id="decision-title" tabindex="-1">'+scene.title+'</h2><div class="response-block"><span class="choice-made">你选择了「'+item.label+'」</span><p class="story-copy">'+item.outcome(state.choices)+'</p></div><div class="response-object">'+icon('chest',19)+'<span>记忆里的物件 <strong>'+item.object+'</strong></span></div><div class="action-row"><button class="primary" id="advance">'+(index===total-1?'打开退休的抽屉':'走到 '+SCENES[index+1].age+' 岁')+'</button></div>';
}
function lastPage(closed){
  const objects=endingItems(state.choices);
  const sentence=closed
    ? (state.choices[11]===0?'你把钥匙交了出去。明早，接班的人会先读到你留在尺子底下的那张字条。':'你把椅子挪到窗边。明早醒来时，可以再多坐一会儿。')
    :'你拉开抽屉，三件旧物还在。拿起一件，看看它是怎么留下来的。';
  return '<h2 id="decision-title" tabindex="-1">'+(closed?'手记的最后一页':'退休这天的抽屉')+'</h2><p class="story-copy">'+sentence+'</p><div class="keepsakes">'+objects.map(o=>'<details class="keepsake"><summary>'+icon('chest',17)+o.name+icon('chevron',14)+'</summary><p>'+o.description+'</p></details>').join('')+'</div><div class="action-row">'+(closed?'<button class="primary" id="final-book">'+icon('book',17)+'翻阅这本手记</button><button class="action" id="restart">再过一次人生</button>':'<button class="primary" id="finish">'+icon('book',17)+'合上手记</button>')+'</div>';
}
function render(focus=false){
  const i=currentIndex(), s=SCENES[i], chapter=Math.floor(i/3), closed=state.stage==='closed', ending=closed||state.stage==='retirement';
  el('chapter-title').textContent=ending?(closed?'手记已合上':'退休这天'):chapterTitles[chapter];
  el('chapter-no').textContent=ending?'终章':chapterNumbers[chapter];
  el('scene-counter').innerHTML='第 <b>'+formatNumber(i+1)+'</b> / <em>'+total+'</em> 幕';
  const art=ending?'home':s.art, path='./assets/'+art+'.webp';
  const img=el('scene-image');if(img.getAttribute('src')!==path) img.src=path;img.alt=altText[art];
  el('place').innerHTML=icon('pin',16)+(ending?'家中 · 窗边':s.place);
  el('age').innerHTML=ageGlyph(s.age);el('season').innerHTML=icon('sun',17)+seasonNames[s.season];
  let label='', content='';
  if(state.stage==='choose'){label=icon('choice',17)+'此刻的选择';content=options(s);}
  else if(state.stage==='response'){label=icon('note',17)+'选择之后';content=response(s,i);}
  else {label=icon(closed?'book':'chest',17)+(closed?'此生手记':'岁月留物');content=lastPage(closed);}
  el('paper-label').innerHTML=label;el('paper-content').innerHTML=content;
  renderRoute(i);
  el('regret-sub').textContent=closed?(state.rewritten?'手记已合上，仍可回看那一页。':'这一生，你保留了每一个选择。'):state.rewritten?'那一页已改写，可以回看。':'一生只有一次，回到某个选择。';
  el('regret-count').textContent=closed&&!state.rewritten?'已封存':(state.rewritten?'0':'1')+' / 1';
  el('save-status').innerHTML=icon(saved?'save':'note',14)+(saved?(state.choices.length?'进度已保存在此设备':'进度自动保存在此设备'):'此浏览器暂时无法保存进度');
  if(focus){
    el('decision-title').focus({preventScroll:true});
    el('decision').classList.remove('appear');void el('decision').offsetWidth;el('decision').classList.add('appear');
    if(el('decision-title').getBoundingClientRect().top < 0) el('decision').scrollIntoView({block:'start'});
  }
}
el('journey-heading').innerHTML=icon('route',20)+'人生轨迹';
el('book').innerHTML=icon('book',18)+'<span>人生手记</span>';el('book').setAttribute('aria-label','人生手记');el('book').addEventListener('click',()=>journal.open());
el('regret').querySelector('.regret-symbol').innerHTML='<img src="./assets/hourglass.svg" width="27" height="32" alt="">';
el('regret').querySelector('.regret-chevron').innerHTML=icon('chevron',16);
el('regret').addEventListener('click',()=>journal.open(state.rewritten?.index));
el('route').addEventListener('click',e=>{const stop=e.target.closest('[data-stop]');if(stop&&!stop.disabled)journal.open(Number(stop.dataset.stop));});
el('paper-content').addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn) return;
  if(btn.hasAttribute('data-option')) return update(choose(state,Number(btn.dataset.option)),'choose');
  if(btn.id==='advance') return update(advance(state),'page');
  if(btn.id==='finish') return journal.confirmFinish();
  if(btn.id==='restart') return journal.confirmRestart();
  if(btn.id==='final-book') return journal.open();
});
el('sound').addEventListener('click',()=>{
  sound=!sound;try{localStorage.setItem('one-regret.sound',sound?'on':'off');}catch{}
  soundButton();tone('page');
});
document.addEventListener('keydown',e=>{
  if(e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || journal.isOpen()) return;
  const key=e.key.toLowerCase();
  if(key==='j'){e.preventDefault();return journal.open();}
  if(state.stage!=='choose' || !['1','2','a','b'].includes(key)) return;
  e.preventDefault();update(choose(state,['1','a'].includes(key)?0:1),'choose');
});
window.addEventListener('storage',e=>{
  if(e.key==='one-regret.life.v1'||e.key===null){
    if(journal.isOpen()) el('journal-dialog').close();
    state=readSave();render();el('announce').textContent='已载入此设备上最新的游戏进度。';
  }
});
soundButton();render();
