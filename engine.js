const SCENE_COUNT = 12;
const SAVE_KEY = "one-regret.life.v1";

export function newGame() {
  return { choices: [], stage: "choose", rewritten: null };
}

function isOption(value) {
  return value === 0 || value === 1;
}

function isValidState(state) {
  if (!state || !Array.isArray(state.choices)) return false;
  const { choices, stage, rewritten } = state;
  if (choices.length > SCENE_COUNT) return false;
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
  const { index, from, to } = rewritten;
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
  return { ...state, choices, rewritten: { index, from, to } };
}

export function closeBook(state) {
  if (!isValidState(state) || state.stage !== "retirement") return state;
  return { ...state, stage: "closed" };
}

export function readSave() {
  try {
    const state = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
    if (isValidState(state)) return state;
  } catch {
    // The browser may block storage or contain an interrupted legacy save.
  }
  return newGame();
}

export function writeSave(state) {
  if (!isValidState(state)) return false;
  try {
    globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
