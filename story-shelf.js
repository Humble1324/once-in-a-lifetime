import {icon} from './icons.js';

const coverPaths = {
  station: './assets/station.webp',
  workshop: './assets/workshop.webp',
  radio: './radio.webp',
  ferry: './ferry.webp'
};

function progressFor(story, save) {
  const total = story.ages.length;
  const count = save?.choices.length || 0;
  if (save?.stage === 'closed') {
    return { status: '已完结', action: '回看结局', note: '已记下全部 ' + total + ' 幕' };
  }
  if (save?.stage === 'retirement') {
    return { status: '退休这天', action: '继续整理旧物', note: '已记下全部 ' + total + ' 幕' };
  }
  if (!count) {
    return { status: '未开始', action: '进入故事', note: '共 ' + total + ' 幕' };
  }
  const index = save.stage === 'choose' ? count : count - 1;
  return {
    status: '进行中 · ' + story.ages[index] + ' 岁',
    action: '继续故事',
    note: '已记 ' + count + ' / ' + total + ' 幕'
  };
}

function storyCard(story, save, onSelect) {
  const {status, action, note} = progressFor(story, save);
  const card = document.createElement('article');
  card.className = 'shelf-card';
  card.innerHTML = `
    <div class="shelf-cover">
      <img alt="" decoding="async">
      <span class="shelf-state"></span>
    </div>
    <div class="shelf-paper">
      <h3></h3>
      <p class="shelf-blurb"></p>
      <div class="shelf-foot">
        <button type="button" class="shelf-enter"></button>
        <span class="shelf-progress"></span>
      </div>
    </div>`;
  card.querySelector('img').src = coverPaths[story.cover] || coverPaths.station;
  card.querySelector('h3').textContent = story.name;
  const description = card.querySelector('.shelf-blurb');
  description.id = 'shelf-description-' + story.id;
  description.textContent = story.blurb;
  const statusElement = card.querySelector('.shelf-state');
  statusElement.textContent = status;
  const progress = card.querySelector('.shelf-progress');
  progress.id = 'shelf-progress-' + story.id;
  progress.textContent = note;
  const button = card.querySelector('button');
  button.dataset.story = story.id;
  button.innerHTML = icon('book', 17);
  button.append(action);
  button.setAttribute('aria-label', action + '《' + story.name + '》');
  button.setAttribute('aria-describedby', description.id + ' ' + progress.id);
  button.addEventListener('click', () => onSelect(story.id));
  return card;
}

function cityButton(story, save, onSelect) {
  const {status, action} = progressFor(story, save);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'city-choice';
  button.innerHTML = '<span class="city-choice-name"></span><span class="city-choice-story"></span>';
  button.querySelector('.city-choice-name').textContent = story.city;
  button.querySelector('.city-choice-story').textContent = save?.choices.length
    ? story.name + ' · ' + status
    : story.name;
  const region = story.city === story.province ? story.city : story.province + ' · ' + story.city;
  button.setAttribute('aria-label', action + '，' + region + '《' + story.name + '》');
  button.addEventListener('click', () => onSelect(story.id));
  return button;
}

export function renderShelf({element, classics, cities, getSave, onSelect}) {
  element.innerHTML = `
    <header class="shelf-intro">
      <h2 id="shelf-title" tabindex="-1">选一本人生手记</h2>
      <p>每本手记单独保存。每一生，你都有一次改写往事的机会。</p>
    </header>
    <section class="city-shelf" aria-labelledby="city-shelf-title">
      <div class="city-feature">
        <div>
          <h3 id="city-shelf-title">在一座城里过一生</h3>
          <p>31 座省会、自治区首府与直辖市。每座城都有一段从 18 岁走到退休的故事。</p>
        </div>
        <button type="button" class="city-roll">${icon('route', 20)}随机抽一座城</button>
      </div>
      <details class="city-directory">
        <summary>自己选一座城</summary>
        <div class="city-grid"></div>
      </details>
    </section>
    <section aria-labelledby="classic-shelf-title">
      <h3 id="classic-shelf-title" class="classic-shelf-title">经典手记</h3>
      <div class="shelf-grid"></div>
    </section>`;
  element.querySelector('.city-roll').addEventListener('click', () => {
    const drawn = cities[Math.floor(Math.random() * cities.length)];
    onSelect(drawn.id);
  });
  element.querySelector('.city-grid').append(
    ...cities.map(story => cityButton(story, getSave(story.id), onSelect))
  );
  element.querySelector('.shelf-grid').append(
    ...classics.map(story => storyCard(story, getSave(story.id), onSelect))
  );
}
