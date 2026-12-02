import {SCENES as classicScenes} from './story.js';
import {woodStory} from './wood.js';
import {radioStory} from './radio.js';
import {ferryStory} from './ferry.js';
import {cityStories} from './city-stories.js';
import {renderShelf} from './story-shelf.js?v=3';
import {newGame, choose, advance, rewrite, closeBook, readExistingSave, writeSave, saveKey, sceneContext} from './engine.js?v=3';
import {setupJournal} from './journal.js?v=2';
import {icon} from './icons.js';

const el = id => document.getElementById(id);
const classics = [woodStory, radioStory, ferryStory];
const stories = [...classics, ...cityStories];
const total = 12;
const formatNumber = n => String(n).padStart(2,'0');
const chapterNumbers = ['第一章','第二章','第三章','第四章'];
const altText = {
  radio:'深夜电台里，话筒旁的指示灯还亮着，窗外是城市的夜色。',
  ferry:'清晨的河面上，一艘渡船停靠在码头边。',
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
let story = null;
let state = null;
const memorySaves = new Map();
function storedGame(id) {
  return memorySaves.get(id) ?? readExistingSave(id);
}
function getScene(index) {
  if (story.id === 'wood' && index < state.classicThrough) return classicScenes[index];
  return story.sceneAt(index, sceneContext(state,index));
}
function branchOrigin(index) {
  if (story.id==='wood' && index<state.classicThrough) return '';
  const prefix=sceneContext(state,index);
  const title=getScene(index).title;
  for(let i=prefix.length-1;i>=0;i--){
    if(prefix[i]!==state.choices[i]) continue;
    const other=prefix.slice();
    other[i]=1-other[i];
    if(story.sceneAt(index,other).title!==title){
      const earlier=getScene(i);
      return '<p class="branch-origin">'+icon('route',16)+earlier.age+' 岁的选择 · '+earlier.choices[prefix[i]].label+'</p>';
    }
  }
  return '';
}
function navigateTo(id) {
  const url=new URL(location.href);
  if(id) url.searchParams.set('story',id);
  else url.searchParams.delete('story');
  url.hash='';
  history.pushState(null,'',url);
  showLocation(true);
}
function showLocation(focus=false) {
  if(journal.isOpen()) el('journal-dialog').close();
  const id=new URL(location.href).searchParams.get('story');
  story=stories.find(item=>item.id===id) || null;
  const reading=Boolean(story);
  el('story-shelf').hidden=reading;
  el('game').hidden=!reading;
  el('shelf-button').hidden=!reading;
  el('book').hidden=!reading;
  el('skip').href=reading?'#decision-title':'#shelf-title';
  el('skip').textContent=reading?'跳到当前选择':'跳到故事选择';
  document.title=reading?story.name+' · 这辈子，只能后悔一次':'这辈子，只能后悔一次';
  if(reading){
    state=storedGame(id) || newGame();
    saved=!memorySaves.has(id);
    render(focus);
  } else {
    state=null;
    renderShelf({element:el('story-shelf'),classics,cities:cityStories,getSave:storedGame,onSelect:navigateTo});
    if(focus) el('shelf-title').focus({preventScroll:true});
  }
  if(focus) window.scrollTo({top:0,behavior:'instant'});
}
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
  state=next;
  saved=writeSave(state,story.id);
  if(saved) memorySaves.delete(story.id);
  else memorySaves.set(story.id,state);
  tone(kind);render(focus);
}
const journal = setupJournal({
  getState:()=>state,getScene,icon,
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
  el('route').innerHTML=story.ages.map((age,i)=>{
    const active=index===i, past=i<state.choices.length;
    // Keep age labels apart while the current stop travels along the line.
    const label=active || (fixed.includes(i) && Math.abs(index-i)>1);
    const cls='station'+(active?' current':'')+(past?' past':'');
    const text=i===total-1?'退休':age+' 岁';
    const desc=age+'岁，'+(past?'翻看手记':active?'当前一幕':'尚未到达');
    return '<button type="button" class="'+cls+'" data-stop="'+i+'" aria-label="'+desc+'" title="'+desc+'" '+(active?'aria-current="step" ':'')+(past?'':'disabled')+'><i aria-hidden="true"></i>'+(label?'<span>'+text+'</span>':'')+'</button>';
  }).join('');
}
function options(scene,index) {
  const question=scene.question ? '<p class="question">'+scene.question+'</p>' : '';
  return '<h2 id="decision-title" tabindex="-1">'+scene.title+'</h2>'+branchOrigin(index)+'<p class="story-copy">'+scene.intro(state.choices)+'</p><div class="choice-area">'+question+'<div class="choices">'+
    scene.choices.map((o,i)=>'<button class="option" data-option="'+i+'"><span class="opt-key" aria-hidden="true">'+(i?'B':'A')+'</span><span class="opt-text"><strong>'+o.label+'</strong>'+(o.detail?'<small>'+o.detail+'</small>':'')+'</span></button>').join('')+'</div></div>';
}
function response(scene,index) {
  const item=scene.choices[state.choices[index]];
  return '<h2 id="decision-title" tabindex="-1">'+scene.title+'</h2><div class="response-block"><span class="choice-made">你选择了「'+item.label+'」</span><p class="story-copy">'+item.outcome(state.choices)+'</p></div><div class="response-object">'+icon('chest',19)+'<span>记忆里的物件 <strong>'+item.object+'</strong></span></div><div class="action-row"><button class="primary" id="advance">'+(index===total-1?'打开退休的抽屉':'下一幕 · '+getScene(index+1).title)+'</button></div>';
}
function lastPage(closed){
  const objects=story.endingItems(state.choices,getScene);
  const sentence=closed
    ? story.closing(state.choices,getScene)
    :'你拉开抽屉，三件旧物还在。拿起一件，看看它是怎么留下来的。';
  return '<h2 id="decision-title" tabindex="-1">'+(closed?'手记的最后一页':'退休这天的抽屉')+'</h2><p class="story-copy">'+sentence+'</p><div class="keepsakes">'+objects.map(o=>'<details class="keepsake"><summary>'+icon('chest',17)+o.name+icon('chevron',14)+'</summary><p>'+o.description+'</p></details>').join('')+'</div><div class="action-row">'+(closed?'<button class="primary" id="another-story">翻开别的人生</button><button class="action" id="final-book">'+icon('book',17)+'翻阅这本手记</button><button class="text-action" id="restart">从头重读本篇</button>':'<button class="primary" id="finish">'+icon('book',17)+'合上手记</button>')+'</div>';
}
function render(focus=false){
  const i=currentIndex(), s=getScene(i), chapter=Math.floor(i/3), closed=state.stage==='closed', ending=closed||state.stage==='retirement';
  el('chapter-title').textContent=ending?(closed?'手记已合上':'退休这天'):story.chapters[chapter];
  el('chapter-no').textContent=ending?'终章':chapterNumbers[chapter];
  el('shelf-button').title='返回故事书架 · 正在读《'+story.name+'》';
  el('scene-counter').innerHTML='第 <b>'+formatNumber(i+1)+'</b> / <em>'+total+'</em> 幕';
  const art=ending?(story.id==='wood'?'home':story.cover):s.art;
  const path=(art==='radio'||art==='ferry'?'./':'./assets/')+art+'.webp';
  const img=el('scene-image');if(img.getAttribute('src')!==path) img.src=path;img.alt=altText[art];
  el('place').innerHTML=icon('pin',16)+(ending?'退休 · 收起手记':s.place);
  el('age').innerHTML=ageGlyph(s.age);el('season').innerHTML=icon('sun',17)+seasonNames[s.season];
  let label='', content='';
  if(state.stage==='choose'){label=icon('choice',17)+'此刻的选择';content=options(s,i);}
  else if(state.stage==='response'){label=icon('note',17)+'选择之后';content=response(s,i);}
  else {label=icon(closed?'book':'chest',17)+(closed?'此生手记':'岁月留物');content=lastPage(closed);}
  el('paper-label').innerHTML=label+'<span class="running-story">'+story.name+'</span>';el('paper-content').innerHTML=content;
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
el('shelf-button').innerHTML=icon('back',15)+'选故事';
el('shelf-button').addEventListener('click',()=>navigateTo(null));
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
  if(btn.id==='another-story') return navigateTo(null);
  if(btn.id==='restart') return journal.confirmRestart();
  if(btn.id==='final-book') return journal.open();
});
el('sound').addEventListener('click',()=>{
  sound=!sound;try{localStorage.setItem('one-regret.sound',sound?'on':'off');}catch{}
  soundButton();tone('page');
});
document.addEventListener('keydown',e=>{
  if(!story || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || journal.isOpen()) return;
  const key=e.key.toLowerCase();
  if(key==='j'){e.preventDefault();return journal.open();}
  if(state.stage!=='choose' || !['1','2','a','b'].includes(key)) return;
  e.preventDefault();update(choose(state,['1','a'].includes(key)?0:1),'choose');
});
window.addEventListener('popstate',()=>showLocation(true));
window.addEventListener('storage',e=>{
  if(e.key!==null && !stories.some(item=>saveKey(item.id)===e.key)) return;
  if(e.key) {
    const changed=stories.find(item=>saveKey(item.id)===e.key);
    memorySaves.delete(changed.id);
    if(story && story.id!==changed.id) return;
  } else memorySaves.clear();
  showLocation();
  el('announce').textContent='已载入此设备上最新的游戏进度。';
});
soundButton();showLocation();
