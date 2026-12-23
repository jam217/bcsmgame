(function (root) {
  'use strict';
  var P = root.Palace;
  var State = P.State;
  var Storage = P.Storage;
  var UI = P.UI;
  var Dialogue = P.Dialogue;

  function enterGame() {
    State.update(function (draft) { draft.screen = 'game'; }, 'enter-game');
    UI.showScreen('game');
    UI.renderScene(State.get().sceneId);
    UI.renderTime(State.get());
  }
  function continueGame() {
    var saved = Storage.getLatest();
    if (!saved) {
      UI.toast('尚无可继续的存档，请先开始游戏。');
      return;
    }
    State.replace(saved, 'continue');
    enterGame();
    UI.toast('已载入最近的本地进度。');
  }
  function exportSave() {
    try {
      var payload = Storage.makeExport(State.snapshot());
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      var url = root.URL.createObjectURL(blob);
      var anchor = root.document.createElement('a');
      anchor.href = url;
      anchor.download = 'palace-avg-save-' + new Date().toISOString().slice(0, 10) + '.json';
      root.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      root.URL.revokeObjectURL(url);
      UI.toast('存档文件已导出。');
    } catch (error) {
      console.error(error);
      UI.toast('导出失败，请检查浏览器下载权限。');
    }
  }
  function importSave(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var imported = Storage.readImportObject(parsed);
        State.replace(imported, 'import');
        Storage.saveSession(State.snapshot());
        enterGame();
        UI.close();
        UI.toast('存档已导入并载入。');
      } catch (error) {
        UI.toast(error && error.message ? error.message : '文件读取失败。');
      }
    };
    reader.onerror = function () { UI.toast('无法读取所选文件。'); };
    reader.readAsText(file, 'utf-8');
  }
  function updateSetting(input) {
    var key = input.dataset.setting;
    var value = Math.max(0, Math.min(100, Number(input.value)));
    if (!['bgmVolume', 'sfxVolume', 'textSpeed', 'autoPlaySpeed'].includes(key)) return;
    State.update(function (draft) { draft.settings[key] = value; }, 'setting');
    var output = root.document.querySelector('[data-value="' + key + '"]');
    if (output) output.value = String(value);
    if (key === 'bgmVolume') P.Audio.setVolume('bgm', value);
    if (key === 'sfxVolume') P.Audio.setVolume('sfx', value);
  }
  function toggleFullscreen() {
    var app = root.document.getElementById('app');
    var doc = root.document;
    if (doc.fullscreenElement) {
      if (doc.exitFullscreen) { var exitResult = doc.exitFullscreen(); if (exitResult && exitResult.catch) exitResult.catch(function () {}); }
      return;
    }
    if (!app || !app.requestFullscreen) return;
    app.requestFullscreen().then(function () {
      try {
        if (root.screen && root.screen.orientation && typeof root.screen.orientation.lock === 'function') {
          root.screen.orientation.lock('landscape').catch(function () {});
        }
      } catch (error) { /* 浏览器不支持方向锁定时忽略 */ }
    }).catch(function () { /* 全屏权限不可用时忽略 */ });
  }

  function handleAction(actionNode) {
    var action = actionNode.dataset.action;
    switch (action) {
      case 'start':
        enterGame();
        Dialogue.start(P.Config.introLines);
        break;
      case 'continue': continueGame(); break;
      case 'multiplayer': UI.toast('多人功能暂未开放。'); break;
      case 'settings': UI.open('settings'); break;
      case 'update': UI.open('update'); break;
      case 'map': UI.open('map'); break;
      case 'characters': UI.open('characters'); break;
      case 'inventory': UI.open('inventory'); break;
      case 'attributes': UI.open('attributes'); break;
      case 'notes': UI.open('notes'); break;
      case 'menu': UI.open('menu'); break;
      case 'menu-save': UI.open('save'); break;
      case 'menu-load': UI.open('load'); break;
      case 'save-slot': {
        var saved = Storage.saveSlot(actionNode.dataset.slot, State.snapshot());
        if (saved) {
          UI.refresh();
          UI.toast('已保存至存档位 ' + actionNode.dataset.slot + '。');
        } else UI.toast('保存失败，浏览器可能已限制本地存储。');
        break;
      }
      case 'load-slot': {
        var slotState = Storage.loadSlot(actionNode.dataset.slot);
        if (slotState) {
          State.replace(slotState, 'load-slot');
          enterGame();
          UI.close();
          UI.toast('已读取存档位 ' + actionNode.dataset.slot + '。');
        }
        break;
      }
      case 'export-save': exportSave(); break;
      case 'import-trigger': root.document.getElementById('import-file').click(); break;
      case 'choose-scene': {
        var sceneId = actionNode.dataset.scene;
        if (P.Assets.scenes[sceneId]) {
          State.update(function (draft) { draft.sceneId = sceneId; draft.screen = 'game'; }, 'scene-change');
          UI.renderScene(sceneId);
          UI.close();
          UI.toast('已前往：' + P.Assets.scenes[sceneId].name);
        }
        break;
      }
      case 'back-cover':
        Dialogue.hide();
        State.update(function (draft) { draft.screen = 'cover'; }, 'back-cover');
        UI.close();
        UI.showScreen('cover');
        break;
      case 'close-panel': UI.close(); break;
      case 'back-page': UI.back(); break;
      case 'toggle-time': UI.toggleTime(); break;
      case 'toggle-section': {
        var target = root.document.getElementById('fold-' + actionNode.dataset.section);
        if (target) {
          var isOpen = !target.hidden;
          target.hidden = isOpen;
          actionNode.setAttribute('aria-expanded', String(!isOpen));
        }
        break;
      }
      case 'dialogue-next': Dialogue.advance(); break;
      case 'toggle-autoplay': Dialogue.toggleAutoPlay(); break;
      case 'toggle-fullscreen': toggleFullscreen(); break;
      default: break;
    }
  }

  function init() {
    UI.renderCover();
    UI.showScreen('cover');
    UI.renderScene(State.get().sceneId);
    UI.renderTime(State.get());
    Dialogue.bind({
      panel: root.document.getElementById('dialogue-panel'),
      speaker: root.document.getElementById('dialogue-speaker'),
      text: root.document.getElementById('dialogue-text'),
      hint: root.document.getElementById('dialogue-hint')
    });

    State.subscribe(function (next, previous, reason) {
      if (next.screen === 'game' && next.sceneId !== previous.sceneId) UI.renderScene(next.sceneId);
      UI.renderTime(next);
      // lastSession 自动记录当前单机状态，继续按钮始终可恢复最近进度。
      if (reason !== 'hydrate') Storage.saveSession(next);
    });

    root.document.addEventListener('click', function (event) {
      var actionNode = event.target.closest('[data-action]');
      if (actionNode) handleAction(actionNode);
      else if (event.target.closest('#app') && !event.target.closest('#panel-host .page-content, #panel-host .map-panel, .dialogue-panel, #fullscreen-button, button, input')) UI.showFullscreenControl();
    });
    root.document.addEventListener('input', function (event) {
      if (event.target && event.target.matches('[data-setting]')) updateSetting(event.target);
    });
    root.document.getElementById('import-file').addEventListener('change', function (event) {
      var file = event.target.files && event.target.files[0];
      importSave(file);
      event.target.value = '';
    });

    Storage.requestPersistence().then(function (granted) {
      if (granted) console.info('[Palace] persistent storage granted.');
    });

    // 未配置音频素材时，Audio 模块会静默跳过，不影响游戏流程。
    if (P.Assets.audio.bgm) P.Audio.playBgm(P.Assets.audio.bgm);
  }

  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
