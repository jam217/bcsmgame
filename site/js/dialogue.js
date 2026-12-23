(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  var lines = [];
  var index = 0;
  var timer = null;
  var typing = false;
  var currentText = '';
  var elements = null;

  function delay() {
    var speed = Number(root.Palace.State.get().settings.textSpeed || 48);
    return Math.max(9, Math.round(94 - speed * 0.82));
  }
  function stopTimer() {
    if (timer !== null) root.clearTimeout(timer);
    timer = null;
  }
  function setVisible(visible) {
    if (!elements) return;
    elements.panel.hidden = !visible;
    root.Palace.State.update(function (draft) { draft.dialogue.active = !!visible; }, 'dialogue');
  }
  function renderFull() {
    if (!elements || !lines[index]) return;
    stopTimer();
    typing = false;
    currentText = lines[index].text;
    elements.text.textContent = currentText;
    elements.hint.textContent = index < lines.length - 1 ? '点击继续' : '点击收起';
  }
  function typeNext() {
    if (!elements || !lines[index]) return;
    var line = lines[index];
    if (currentText.length >= line.text.length) {
      typing = false;
      elements.hint.textContent = index < lines.length - 1 ? '点击继续' : '点击收起';
      return;
    }
    currentText += line.text.charAt(currentText.length);
    elements.text.textContent = currentText;
    timer = root.setTimeout(typeNext, delay());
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
    setVisible(true);
    showLine();
  }
  function advance() {
    if (!elements || elements.panel.hidden) return;
    if (typing) { renderFull(); return; }
    index += 1;
    if (index >= lines.length) { setVisible(false); stopTimer(); return; }
    showLine();
  }
  function bind(nextElements) { elements = nextElements; }
  root.Palace.Dialogue = { bind: bind, start: start, advance: advance, hide: function () { stopTimer(); setVisible(false); } };
})(window);
