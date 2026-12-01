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

export function renderShelf({element, stories, getSave, onSelect}) {
  element.innerHTML = `
    <header class="shelf-intro">
      <h2 id="shelf-title" tabindex="-1">选一本人生手记</h2>
      <p>每本手记单独保存。每一生，你都有一次改写往事的机会。</p>
    </header>
    <div class="shelf-grid"></div>`;
  const grid = element.querySelector('.shelf-grid');
  grid.append(...stories.map(story => storyCard(story, getSave(story.id), onSelect)));
}
