const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[ch]);

function readLine(line, choices) {
  return typeof line === "function" ? line(choices) : (line || "");
}

export function setupJournal({ getState, onRewrite, onFinish, onRestart, getScene, icon }) {
  const dialog = document.getElementById("journal-dialog");
  dialog.setAttribute("aria-labelledby", "journal-title");
  let activeIndex = null;
  let returnFocus = null;
  let view = "list";

  function pictogram(name, size = 20) {
    return '<span aria-hidden="true" class="jn-icon">' + icon(name, size) + '</span>';
  }

  function button(action, label, primary = false, symbol = "") {
    const style = primary ? "jn-button jn-primary" : "jn-button";
    return '<button type="button" data-journal="' + action + '" class="' + style + '">' +
      (symbol ? pictogram(symbol, 17) : "") + escapeText(label) + '</button>';
  }

  function frame(title, symbol, content, footer, focusSelector) {
    const isOpening = !dialog.open;
    if (isOpening) returnFocus = document.activeElement;
    dialog.innerHTML = '<div class="jn-frame"><header class="jn-head">' +
      '<div class="jn-title-group"><span class="jn-insignia">' + pictogram(symbol, 22) + '</span>' +
      '<h2 id="journal-title" tabindex="-1">' + escapeText(title) + '</h2></div>' +
      '<button type="button" class="jn-close" data-journal="close" aria-label="关闭手记" title="关闭手记">' +
      pictogram("close", 20) + '</button></header>' +
      '<div class="jn-content">' + content + '</div>' +
      (footer ? '<footer class="jn-actions">' + footer + '</footer>' : '') + '</div>';
    if (isOpening) dialog.showModal();
    const target = dialog.querySelector(focusSelector || "#journal-title");
    target?.focus({ preventScroll: true });
    if (focusSelector && target) target.scrollIntoView({ block: "nearest" });
  }

  function realIndex(index, state) {
    return Number.isInteger(index) && index >= 0 && index < state.choices.length;
  }

  function list(restoreRow = null) {
    view = "list";
    activeIndex = null;
    const state = getState();
    const count = state.choices.length;
    if (!count) {
      frame("人生手记", "book",
        '<section class="jn-empty"><div class="jn-empty-icon">' + pictogram("book", 36) +
        '</div><h3>第一页还空着</h3><p>做出第一个选择，它就会留在这里。之后可以随时翻阅，挑一件往事改写一次。</p></section>',
        button("close", "回到当下", true));
      return;
    }
    const status = state.stage === "closed" ? "手记已合上" :
      state.rewritten ? "改写机会已用" : "还可改写一次";
    const intro = '<div class="jn-meta-row"><span>已记下 ' + count + ' 幕</span><span>' +
      pictogram(state.rewritten || state.stage === "closed" ? "lock" : "feather", 15) +
      escapeText(status) + '</span></div>';
    const rows = state.choices.map((option, index) => {
      const scene = getScene(index);
      const marked = state.rewritten?.index === index;
      return '<li><button type="button" class="jn-entry" data-journal="detail" data-index="' + index + '">' +
        '<span class="jn-age">' + escapeText(scene.age) + '<small>岁</small></span>' +
        '<span class="jn-entry-copy"><strong>' + escapeText(scene.title) + '</strong><span>' +
        escapeText(scene.choices[option].label) + '</span></span>' +
        (marked ? '<span class="jn-tag">已改写</span>' : '') + pictogram("chevron", 17) + '</button></li>';
    }).join("");
    frame("人生手记", "book", intro + '<ol class="jn-entries">' + rows + '</ol>',
      button("close", state.stage === "closed" ? "回到结局" : "回到当下"), realIndex(restoreRow, state) ? '[data-index="' + restoreRow + '"]' : "");
  }

  function passage(label, value, style = "") {
    return '<div class="jn-passage ' + style + '"><span>' + escapeText(label) + '</span><p>' +
      escapeText(value) + '</p></div>';
  }

  function sceneHeading(scene) {
    return '<div class="jn-scene-heading"><span>' + escapeText(scene.age) + ' 岁 · ' +
      escapeText(scene.season) + '</span><h3>' + escapeText(scene.title) + '</h3></div>';
  }

  function detail(index) {
    const state = getState();
    if (!realIndex(index, state)) return list();
    view = "detail";
    activeIndex = index;
    const scene = getScene(index);
    const choice = scene.choices[state.choices[index]];
    const rewritten = state.rewritten?.index === index;
    let content = sceneHeading(scene) +
      '<p class="jn-prose">' + escapeText(readLine(scene.intro, state.choices.slice(0, index))) + '</p>' +
      passage(rewritten ? "改写后的选择" : "当时的选择", choice.label, "jn-highlight") +
      '<p class="jn-prose">' + escapeText(readLine(choice.outcome, state.choices.slice(0, index + 1))) + '</p>';
    if (rewritten) {
      const original = state.choices.slice(0, index + 1);
      original[index] = state.rewritten.from;
      const priorChoice = scene.choices[original[index]];
      content += '<details class="jn-fold"><summary>翻看原来的那一页</summary>' +
        passage("原来的选择", priorChoice.label) + '<p class="jn-prose">' +
        escapeText(readLine(priorChoice.outcome, original)) + '</p></details>';
    }
    let footer = button("list", "返回目录", false, "back");
    if (state.stage !== "closed" && !state.rewritten) footer += button("review", "改写这一页", true, "feather");
    if (rewritten) footer += button("effects", "查看改写后的回响", true);
    frame("手记旧页", "book", content, footer);
  }

  function review() {
    const state = getState();
    const index = activeIndex;
    if (!realIndex(index, state) || state.rewritten || state.stage === "closed") return list();
    view = "review";
    const scene = getScene(index);
    const from = state.choices[index];
    const content = sceneHeading(scene) +
      passage("原来的选择", scene.choices[from].label) +
      passage("准备改为", scene.choices[1 - from].label, "jn-highlight") +
      '<p class="jn-note">' + pictogram("hourglass", 18) +
      '<span>落笔后，唯一一次改写机会就用完了。其余已经做过的决定会保留。</span></p>';
    frame("落笔之前", "feather", content,
      button("cancel-review", "再想想") + button("write", "确认改写一次", true, "feather"));
  }

  function impacts(index, state, before) {
    const result = [];
    const pagesAlreadyWritten = state.rewritten.at ?? state.classicThrough;
    for (let i = index + 1; i < pagesAlreadyWritten; i++) {
      const scene = getScene(i);
      const choice = scene.choices[state.choices[i]];
      const lines = [
        [readLine(scene.intro, before.slice(0, i)), readLine(scene.intro, state.choices.slice(0, i))],
        [readLine(choice.outcome, before.slice(0, i + 1)), readLine(choice.outcome, state.choices.slice(0, i + 1))]
      ];
      const changes = lines.filter(([oldText, newText]) => oldText !== newText);
      if (changes.length) {
        result.push('<details class="jn-fold"><summary>' + escapeText(scene.age) + ' 岁 · ' +
          escapeText(scene.title) + '</summary>' + changes.map(([oldText, newText]) =>
            passage("原来", oldText) + passage("如今", newText, "jn-highlight")).join("") + '</details>');
      }
    }
    return result;
  }

  function effects() {
    const state = getState();
    if (!state.rewritten) return list();
    view = "effects";
    const { index, from, to } = state.rewritten;
    activeIndex = index;
    const scene = getScene(index);
    const before = state.choices.slice();
    before[index] = from;
    const changes = impacts(index, state, before);
    let content = sceneHeading(scene) +
      passage("你重新选择了", scene.choices[to].label, "jn-highlight") +
      '<p class="jn-prose">' + escapeText(readLine(scene.choices[to].outcome, state.choices.slice(0, index + 1))) + '</p>';
    if (changes.length) content += '<h4 class="jn-section-title">后来变动的旧页</h4>' + changes.join("");
    frame("改写后的回响", "feather", content,
      button("list", "翻看手记") + button("close", state.stage === "closed" ? "回到结局" : "回到当下", true));
  }

  function confirmFinish() {
    const state = getState();
    if (state.stage !== "retirement") return;
    view = "finish";
    const text = state.rewritten ? "你的决定都已经记在手记里了。合上手记后，仍然可以翻看这些旧页。" :
      "你还留着唯一一次改写机会。合上手记，就会带着原来的每一个决定结束这一生。";
    frame("合上这本手记？", "book", '<p class="jn-prose jn-confirm-copy">' + text + '</p>',
      button("close", "再看看") + button("finish", "合上手记，读结局", true));
  }

  function confirmRestart() {
    if (getState().stage !== "closed") return;
    view = "restart";
    frame("再过一次人生？", "history",
      '<p class="jn-prose jn-confirm-copy">从 18 岁重新开始，会覆盖这本手记。其他故事的进度各自保留。</p>',
      button("close", "留在这里") + button("restart", "重读这本手记", true));
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      return;
    }
    const control = event.target.closest("button[data-journal]");
    if (!control) return;
    switch (control.dataset.journal) {
      case "close": dialog.close(); break;
      case "list": list(activeIndex); break;
      case "detail": detail(Number(control.dataset.index)); break;
      case "review": review(); break;
      case "cancel-review": detail(activeIndex); break;
      case "write":
        if (view !== "review" || getState().stage === "closed" || getState().rewritten) break;
        onRewrite(activeIndex);
        if (getState().rewritten?.index === activeIndex) effects();
        else list();
        break;
      case "effects": effects(); break;
      case "finish":
        if (view === "finish" && getState().stage === "retirement") { dialog.close(); onFinish(); }
        break;
      case "restart":
        if (view === "restart" && getState().stage === "closed") { dialog.close(); onRestart(); }
        break;
    }
  });

  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    if (returnFocus?.isConnected && !returnFocus.disabled) returnFocus.focus({ preventScroll: true });
    else if (returnFocus?.id && document.getElementById(returnFocus.id)) {
      document.getElementById(returnFocus.id).focus({ preventScroll: true });
    } else {
      const fallback = document.querySelector('#decision-title') || document.getElementById('book');
      fallback?.focus({ preventScroll: true });
    }
  });

  return {
    open(index) { realIndex(index, getState()) ? detail(index) : list(); },
    confirmFinish, confirmRestart, isOpen: () => dialog.open
  };
}
