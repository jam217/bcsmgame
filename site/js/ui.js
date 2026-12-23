(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  var host;
  var toastTimer = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }
  function formatStamp(value) {
    if (!value) return '暂无记录';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '暂无记录';
    return date.getFullYear() + '年' + String(date.getMonth() + 1).padStart(2, '0') + '月' + String(date.getDate()).padStart(2, '0') + '日 ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  }
  function panelShell(title, body, extraClass) {
    return '<div class="panel-backdrop" id="panel-backdrop">' +
      '<section class="dialog-panel ' + (extraClass || '') + '" role="dialog" aria-modal="true" aria-label="' + escapeHtml(title) + '">' +
      '<button class="panel-close" data-action="close-panel" aria-label="关闭">×</button>' +
      '<h2 class="panel-heading">' + escapeHtml(title) + '</h2>' + body +
      '</section></div>';
  }
  function renderMap(state) {
    var scenes = root.Palace.Assets.scenes;
    var ids = Object.keys(scenes);
    var entries = ids.map(function (id) {
      var scene = scenes[id];
      return '<button class="map-entry ' + (state.sceneId === id ? 'is-current' : '') + '" data-action="choose-scene" data-scene="' + id + '">' +
        '<strong>' + escapeHtml(scene.name) + '</strong><small>' + escapeHtml(scene.hint) + '</small></button>';
    }).join('');
    return panelShell('地图', '<p class="panel-note">选择地点即可前往对应场景。</p><div class="map-grid">' + entries + '</div>');
  }
  function renderSettings(state) {
    var settings = state.settings;
    var rows = [
      ['bgmVolume', 'BGM 音量', settings.bgmVolume],
      ['sfxVolume', '音效音量', settings.sfxVolume],
      ['textSpeed', '文字速度', settings.textSpeed]
    ].map(function (item) {
      return '<div class="setting-row"><label for="setting-' + item[0] + '">' + item[1] + '</label>' +
        '<input class="range-control" id="setting-' + item[0] + '" data-setting="' + item[0] + '" type="range" min="0" max="100" step="1" value="' + Number(item[2]) + '">' +
        '<output class="setting-value" data-value="' + item[0] + '">' + Number(item[2]) + '</output></div>';
    }).join('');
    var bg = root.Palace.Assets.settingBackground;
    var body = '<p class="panel-note">调整会自动保存在本机。</p><div class="settings-list">' + rows + '</div>';
    return panelShell('设置', body, 'settings-panel') .replace('class="dialog-panel settings-panel"', 'class="dialog-panel settings-panel" style="background-image:linear-gradient(110deg,rgba(25,22,17,.94),rgba(18,17,14,.94)),url(\'' + bg + '\')"');
  }
  function renderUpdates() {
    var updates = '<div class="update-column"><h3 class="column-title">更新记录</h3>' +
      '<div class="fold-section"><button class="fold-title" data-action="toggle-section" data-section="log-010" aria-expanded="true">0.1.0 · 单机外壳</button><div class="fold-content" id="fold-log-010"><p>完成横屏 16:9 主框架、场景切换与基础导航。</p><p>加入本地存档、导入导出、设置和逐字对话。</p><p>多人、登录、云端与剧情系统暂未接入。</p></div></div>' +
      '<div class="fold-section"><button class="fold-title" data-action="toggle-section" data-section="log-plan" aria-expanded="false">后续规划</button><div class="fold-content" id="fold-log-plan" hidden><p>预留人物关系、属性、背包和剧情标记的数据结构。</p><p>后续可在此基础上接入完整章节内容。</p></div></div></div>' +
      '<div class="update-column"><h3 class="column-title">教程</h3>' +
      '<div class="fold-section"><button class="fold-title" data-action="toggle-section" data-section="guide-start" aria-expanded="true">开始游戏</button><div class="fold-content" id="fold-guide-start"><p>点击「开始」进入当前场景，右下方菱形菜单可打开各项功能。</p><p>点击左上角时间卡片，可以收起或展开日期信息。</p></div></div>' +
      '<div class="fold-section"><button class="fold-title" data-action="toggle-section" data-section="guide-save" aria-expanded="false">存档与读档</button><div class="fold-content" id="fold-guide-save" hidden><p>在菜单中选择存档或读档，可使用三个本地存档位。</p><p>存档面板支持导出 JSON 文件；导入文件可恢复存档。</p></div></div>' +
      '<div class="fold-section"><button class="fold-title" data-action="toggle-section" data-section="guide-scene" aria-expanded="false">切换场景</button><div class="fold-content" id="fold-guide-scene" hidden><p>点击「地图」，再选择地点即可切换背景场景。</p><p>当前切换只改变场景，不包含移动剧情或事件判定。</p></div></div></div>';
    return panelShell('更新', '<div class="update-columns">' + updates + '</div>');
  }
  function renderMenu() {
    var actions = [
      ['menu-save', '存档'], ['menu-load', '读档'], ['settings', '设置'],
      ['update', '更新'], ['back-cover', '返回封面']
    ];
    var buttons = actions.map(function (item) {
      return '<button class="menu-entry" data-action="' + item[0] + '">' + item[1] + '</button>';
    }).join('');
    return panelShell('菜单', '<div class="menu-list">' + buttons + '</div>');
  }
  function renderSlots(mode, state, storage) {
    var slots = storage.getSlots();
    var rows = [1, 2, 3].map(function (id) {
      var slot = slots[String(id)];
      var sceneName = slot && slot.state && root.Palace.Assets.scenes[slot.state.sceneId] ? root.Palace.Assets.scenes[slot.state.sceneId].name : '';
      var meta = slot ? formatStamp(slot.savedAt) + (sceneName ? ' · ' + sceneName : '') : '空存档位';
      var action = mode === 'save' ? 'save-slot' : 'load-slot';
      var disabled = mode === 'load' && !slot;
      var label = mode === 'save' ? (slot ? '覆盖' : '保存') : '读取';
      return '<div class="slot-row"><div class="slot-meta"><strong>存档位 ' + id + '</strong><small>' + escapeHtml(meta) + '</small></div>' +
        '<div class="slot-actions"><button class="small-action" data-action="' + action + '" data-slot="' + id + '" ' + (disabled ? 'disabled' : '') + '>' + label + '</button></div></div>';
    }).join('');
    var fileActions = mode === 'save' ? '<div class="file-actions"><button class="line-action" data-action="export-save">导出当前存档</button><button class="line-action" data-action="import-trigger">导入存档文件</button></div>' : '';
    var title = mode === 'save' ? '存档' : '读档';
    var note = mode === 'save' ? '选择一个本地存档位保存当前进度。' : '选择存档位读取进度。';
    return panelShell(title, '<p class="panel-note">' + note + '</p><div class="slot-list">' + rows + '</div>' + fileActions);
  }
  function renderCharacters() {
    var chars = root.Palace.Assets.characters;
    var cards = Object.keys(chars).map(function (key) {
      var item = chars[key];
      return '<article class="character-card"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" loading="lazy"><div><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.role) + '</small></div></article>';
    }).join('');
    return panelShell('人物', '<p class="panel-note">人物档案预留位。关系数值与个人剧情将在后续内容中接入。</p><div class="character-grid">' + cards + '</div>');
  }
  function renderInventory(state) {
    var items = Array.isArray(state.inventory) ? state.inventory : [];
    var body = items.length ? '<div class="empty-state">' + items.map(escapeHtml).join('　／　') + '</div>' : '<div class="empty-state">此处暂未收纳物品</div>';
    return panelShell('背包', body);
  }
  function renderAttributes(state) {
    var rows = [
      ['声望', state.attributes.reputation], ['德行', state.attributes.virtue],
      ['势力', state.attributes.influence], ['银两', state.attributes.funds]
    ].map(function (item) {
      return '<div class="attribute-row"><span>' + item[0] + '</span><strong>' + Number(item[1] || 0) + '</strong></div>';
    }).join('');
    return panelShell('属性', '<p class="panel-note">当前为初始数值，后续可由剧情事件修改。</p><div class="attribute-list">' + rows + '</div>');
  }
  function open(type, options) {
    if (!host) host = root.document.getElementById('panel-host');
    var state = root.Palace.State.get();
    var html = '';
    switch (type) {
      case 'map': html = renderMap(state); break;
      case 'settings': html = renderSettings(state); break;
      case 'update': html = renderUpdates(); break;
      case 'menu': html = renderMenu(); break;
      case 'save': html = renderSlots('save', state, root.Palace.Storage); break;
      case 'load': html = renderSlots('load', state, root.Palace.Storage); break;
      case 'characters': html = renderCharacters(); break;
      case 'inventory': html = renderInventory(state); break;
      case 'attributes': html = renderAttributes(state); break;
      default: return;
    }
    host.innerHTML = html;
    var backdrop = root.document.getElementById('panel-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function (event) {
        if (event.target === backdrop) close();
      });
    }
  }
  function close() {
    if (!host) host = root.document.getElementById('panel-host');
    if (host) host.innerHTML = '';
  }
  function toast(message) {
    var node = root.document.getElementById('toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    if (toastTimer) root.clearTimeout(toastTimer);
    toastTimer = root.setTimeout(function () { node.classList.remove('is-visible'); }, 2200);
  }
  function showScreen(screen) {
    var cover = root.document.getElementById('cover-screen');
    var game = root.document.getElementById('game-screen');
    cover.classList.toggle('is-active', screen === 'cover');
    game.classList.toggle('is-active', screen === 'game');
  }
  function renderScene(sceneId) {
    var scene = root.Palace.Assets.scenes[sceneId] || root.Palace.Assets.scenes.outskirts;
    var image = root.document.getElementById('scene-image');
    var title = root.document.getElementById('scene-title');
    if (image) {
      image.classList.remove('asset-missing');
      image.onerror = function () { image.classList.add('asset-missing'); };
      image.src = scene.image;
    }
    if (title) title.textContent = scene.name;
  }
  function renderCover() {
    var cover = root.document.getElementById('cover-art');
    if (cover) {
      cover.onerror = function () { cover.style.display = 'none'; };
      cover.src = root.Palace.Assets.cover;
    }
    root.document.getElementById('game-title').textContent = root.Palace.Config.gameName;
    root.document.title = root.Palace.Config.gameName;
  }
  function renderTime(state) {
    var time = state.gameTime;
    var era = root.document.getElementById('time-era');
    var date = root.document.getElementById('time-date');
    if (era) era.textContent = time.dynasty + ' · ' + time.reign;
    if (date) date.textContent = time.date + '　' + time.period;
  }
  function toggleTime() {
    var card = root.document.getElementById('time-card');
    if (!card) return;
    var collapsed = card.classList.toggle('is-collapsed');
    card.setAttribute('aria-expanded', String(!collapsed));
  }

  root.Palace.UI = {
    open: open,
    close: close,
    toast: toast,
    showScreen: showScreen,
    renderScene: renderScene,
    renderCover: renderCover,
    renderTime: renderTime,
    toggleTime: toggleTime
  };
})(window);
