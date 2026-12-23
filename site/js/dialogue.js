(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  var lines = [];
  var index = 0;
  var timer = null;
  var typing = false;
  var currentText = '';
  var elements = null;

  function textDelay() {
    var speed = Number(root.Palace.State.get().settings.textSpeed || 48);
    return Math.max(9, Math.round(94 - speed * 0.82));
  }
  function autoDelay() {
    var speed = Number(root.Palace.State.get().settings.autoPlaySpeed == null ? 50 : root.Palace.State.get().settings.autoPlaySpeed);
    return Math.max(1100, Math.round(7800 - speed * 66));
  }
  function stopTimer() {
    if (timer !== null) root.clearTimeout(timer);
    timer = null;
  }
  function setAutoButton() {
    if (!elements || !elements.auto) return;
    var active = !!root.Palace.State.get().dialogue.autoPlay;
    elements.auto.classList.toggle('is-active', active);
    elements.auto.setAttribute('aria-pressed', String(active));
    elements.auto.textContent = active ? '自动·开' : '自动';
  }
  function setVisible(visible) {
    if (!elements) return;
    elements.panel.hidden = !visible;
    root.Palace.State.update(function (draft) { draft.dialogue.active = !!visible; }, 'dialogue');
  }
  function scheduleAutoPlay() {
    stopTimer();
    if (!root.Palace.State.get().dialogue.autoPlay) return;
    timer = root.setTimeout(function () {
      timer = null;
      advance();
    }, autoDelay());
  }
  function renderFull() {
    if (!elements || !lines[index]) return;
    stopTimer();
    typing = false;
    currentText = lines[index].text;
    elements.text.textContent = currentText;
    elements.hint.textContent = index < lines.length - 1 ? '点击继续' : '点击收起';
    scheduleAutoPlay();
  }
  function typeNext() {
    if (!elements || !lines[index]) return;
    var line = lines[index];
    if (currentText.length >= line.text.length) {
      typing = false;
      elements.hint.textContent = index < lines.length - 1 ? '点击继续' : '点击收起';
      scheduleAutoPlay();
      return;
    }
    currentText += line.text.charAt(currentText.length);
    elements.text.textContent = currentText;
    timer = root.setTimeout(typeNext, textDelay());
  }
  function showLine() {
    if (!lines[index]) { setVisible(false); return; }
    stopTimer();
    currentText = '';
    typing = true;
    elements.speaker.textContent = lines[index].speaker || '旁白';
    elements.text.textContent = '';
    elements.hint.textContent = '点击显示全文';
    typeNext();
    root.Palace.State.update(function (draft) { draft.dialogue.index = index; }, 'dialogue');
  }
  function start(nextLines) {
    if (!elements || !Array.isArray(nextLines) || !nextLines.length) return;
    lines = nextLines.slice();
    index = 0;
    setAutoButton();
    setVisible(true);
    showLine();
  }
  function advance() {
    if (!elements || elements.panel.hidden) return;
    if (typing) { renderFull(); return; }
    stopTimer();
    index += 1;
    if (index >= lines.length) { setVisible(false); return; }
    showLine();
  }
  function toggleAutoPlay() {
    root.Palace.State.update(function (draft) {
      draft.dialogue.autoPlay = !draft.dialogue.autoPlay;
    }, 'dialogue-autoplay');
    setAutoButton();
    if (!root.Palace.State.get().dialogue.autoPlay) stopTimer();
    else if (!typing && elements && !elements.panel.hidden) scheduleAutoPlay();
  }
  function bind(nextElements) {
    elements = nextElements;
    setAutoButton();
  }
  root.Palace.Dialogue = {
    bind: bind,
    start: start,
    advance: advance,
    toggleAutoPlay: toggleAutoPlay,
    hide: function () { stopTimer(); setVisible(false); }
  };
})(window);
