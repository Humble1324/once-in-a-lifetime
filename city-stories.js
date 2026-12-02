import {northCities} from './cities/north.js';
import {eastCities} from './cities/east.js';
import {centralCities} from './cities/central.js';
import {southwestCities} from './cities/southwest.js';
import {northwestCities} from './cities/northwest.js';

const ages = [18, 20, 24, 28, 33, 37, 40, 45, 49, 54, 59, 65];
const seasons = ['夏', '秋', '冬', '春', '夏', '秋', '冬', '春', '夏', '秋', '冬', '春'];
const chapters = ['走进一座城', '在这里过日子', '路分开的时候', '把往事收好'];

function parseChoice(text) {
  const [label, object, outcome] = text.split('~').map(part => part.trim());
  return {label, object, outcome: () => outcome};
}

function makeStory([slug, province, city, name, cover, manuscript]) {
  const rows = manuscript.trim().split('\n');
  const [
    opening, firstBranchA, firstBranchB, age24, age28, age33, age37,
    middle, secondBranchA, secondBranchB, age49, age54, age59, retirement,
  ] = rows;
  const passages = [
    [opening], [firstBranchA, firstBranchB], [age24], [age28], [age33], [age37],
    [middle], [secondBranchA, secondBranchB], [age49], [age54], [age59], [retirement],
  ];
  const place = city === province ? city : province + ' · ' + city;
  const scenes = passages.map((variants, index) => variants.map(row => {
    const [title, prose, first, second] = row.split('|').map(part => part.trim());
    const season = index === 0 && prose.includes('十八岁冬天') ? '冬' : seasons[index];
    return {
      title, place, age: ages[index], season,
      art: index === ages.length - 1 ? 'home' : cover,
      intro(choices) {
        if (index === 8) {
          const memory = scenes[0][0].choices[choices[0]].object;
          return '你整理旧东西，翻到了' + memory + '。' + prose;
        }
        if (index === 9) {
          const memory = scenes[6][0].choices[choices[6]].object;
          return '你又看见了四十岁那年留下的' + memory + '。' + prose;
        }
        return prose;
      },
      choices: [parseChoice(first), parseChoice(second)]
    };
  }));

  function sceneAt(index, choices = []) {
    if (index === 1) return scenes[index][choices[0] ?? 0];
    if (index === 7) return scenes[index][choices[6] ?? 0];
    return scenes[index][0];
  }

  return {
    id: 'city-' + slug, province, city, name, cover, chapters, ages, sceneAt,
    endingItems(choices, playedScene) {
      return [0, 6, 11].map(index => {
        const scene = playedScene(index);
        const selected = scene.choices[choices[index]];
        return {name: selected.object, description: selected.outcome(choices)};
      });
    },
    closing(choices, playedScene) {
      const last = ages.length - 1;
      return playedScene(last).choices[choices[last]].outcome(choices);
    },
  };
}

export const cityStories = [
  ...northCities, ...eastCities, ...centralCities, ...southwestCities, ...northwestCities,
].map(makeStory);
