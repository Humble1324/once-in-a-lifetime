import {cityStories} from './city-stories.js';

const SCENE_COUNT = 12;
const SAVE_KEYS = new Map([
  ["wood", "one-regret.life.v1"],
  ["radio", "one-regret.radio.v1"],
  ["ferry", "one-regret.ferry.v1"],
  ...cityStories.map(({id}) => [id, `one-regret.${id}.v1`]),
]);

export function saveKey(storyId = "wood") {
  return SAVE_KEYS.get(storyId) ?? null;
}

export function newGame() {
  return { choices: [], stage: "choose", rewritten: null, classicThrough: 0 };
}

function isOption(value) {
  return value === 0 || value === 1;
}

function isValidState(state, allowClassic = true) {
  if (!state || !Array.isArray(state.choices)) return false;
  const { choices, stage, rewritten, classicThrough } = state;
  if (choices.length > SCENE_COUNT) return false;
  if (classicThrough !== undefined && (!Number.isInteger(classicThrough) ||
      classicThrough < 0 || classicThrough > choices.length)) return false;
  if (!allowClassic && classicThrough !== 0) return false;
  for (const option of choices) {
    if (!isOption(option)) return false;
  }

  switch (stage) {
    case "choose":
      if (choices.length === SCENE_COUNT) return false;
      break;
    case "response":
      if (choices.length === 0) return false;
      break;
    case "retirement":
    case "closed":
      if (choices.length !== SCENE_COUNT) return false;
      break;
    default:
      return false;
  }

  if (rewritten === null) return true;
  if (!rewritten || typeof rewritten !== "object") return false;
  const { index, from, to, at } = rewritten;
  if (at === undefined && !allowClassic) return false;
  if (at !== undefined && (!Number.isInteger(at) || at <= index || at > choices.length ||
      at < (classicThrough ?? 0))) return false;
  return Number.isInteger(index) && index >= 0 && index < choices.length &&
    isOption(from) && to === 1 - from && choices[index] === to;
}

export function choose(state, option) {
  if (!isValidState(state) || state.stage !== "choose" || !isOption(option)) return state;
  return { ...state, choices: [...state.choices, option], stage: "response" };
}

export function advance(state) {
  if (!isValidState(state) || state.stage !== "response") return state;
  const stage = state.choices.length === SCENE_COUNT ? "retirement" : "choose";
  return { ...state, stage };
}

export function rewrite(state, index) {
  if (!isValidState(state) || state.stage === "closed" || state.rewritten !== null) return state;
  if (!Number.isInteger(index) || index < 0 || index >= state.choices.length) return state;
  const choices = [...state.choices];
  const from = choices[index];
  const to = 1 - from;
  choices[index] = to;
  return { ...state, choices, rewritten: { index, from, to, at: choices.length } };
}

// Choose the scene the player actually encountered. Its dialogue still uses
// the current choices, so it can echo the rewritten history.
export function sceneContext(state, index) {
  const prefix = state.choices.slice(0, index);
  const change = state.rewritten;
  if (change && index > change.index && index < change.at) {
    prefix[change.index] = change.from;
  }
  return prefix;
}

export function closeBook(state) {
  if (!isValidState(state) || state.stage !== "retirement") return state;
  return { ...state, stage: "closed" };
}

export function readExistingSave(storyId = "wood") {
  const key = saveKey(storyId);
  if (key === null) return null;
  try {
    const state = JSON.parse(globalThis.localStorage.getItem(key));
    if (!isValidState(state, storyId === "wood")) return null;
    if (state.classicThrough === undefined) {
      // Old wood saves recorded decisions before the new branch scenes existed.
      return { ...state, classicThrough: state.choices.length };
    }
    return state;
  } catch {
    // Storage may be blocked, or contain an interrupted save.
    return null;
  }
}

export function readSave(storyId = "wood") {
  return readExistingSave(storyId) ?? newGame();
}

export function writeSave(state, storyId = "wood") {
  const key = saveKey(storyId);
  if (key === null || !isValidState(state, storyId === "wood")) return false;
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
