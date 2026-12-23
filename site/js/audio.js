(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  var bgm = null;
  var sfx = null;

  function safePlay(audio) {
    if (!audio || typeof audio.play !== 'function') return;
    var result;
    try { result = audio.play(); }
    catch (error) { return; }
    if (result && typeof result.catch === 'function') result.catch(function () {});
  }
  function setVolume(kind, value) {
    var target = kind === 'bgm' ? bgm : sfx;
    if (target) target.volume = Math.max(0, Math.min(1, Number(value) / 100));
  }
  function playBgm(source) {
    if (!source) return;
    try {
      if (bgm) { bgm.pause(); bgm = null; }
      bgm = new root.Audio(source);
      bgm.loop = true;
      bgm.volume = Number(root.Palace.State.get().settings.bgmVolume) / 100;
      safePlay(bgm);
    } catch (error) {
      console.info('[Palace] no BGM asset configured.');
    }
  }
  function playClick(source) {
    if (!source) return;
    try {
      sfx = new root.Audio(source);
      sfx.volume = Number(root.Palace.State.get().settings.sfxVolume) / 100;
      safePlay(sfx);
    } catch (error) {
      // 没有音效文件时静默跳过。
    }
  }
  root.Palace.Audio = {
    playBgm: playBgm,
    playClick: playClick,
    setVolume: setVolume,
    stop: function () { if (bgm) bgm.pause(); }
  };
})(window);
