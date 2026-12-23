(function (root) {
  'use strict';
  root.Palace = root.Palace || {};

  var listeners = new Set();
  var initial = {
    schemaVersion: 1,
    screen: 'cover',
    sceneId: 'outskirts',
    gameTime: Object.assign({}, root.Palace.Config.initialTime),
    settings: { bgmVolume: 40, sfxVolume: 65, textSpeed: 48, autoPlaySpeed: 50 },
    player: { name: '未命名', title: '初入宫门' },
    attributes: { reputation: 0, virtue: 0, influence: 0, funds: 0 },
    relationships: { emperor: 0, consort: 0, male: 0 },
    inventory: [],
    flags: {},
    dialogue: { active: false, index: 0, autoPlay: false }
  };
  var state = clone(initial);

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function mergeDefaults(saved) {
    var next = clone(initial);
    if (!saved || typeof saved !== 'object') return next;
    Object.keys(saved).forEach(function (key) {
      if (saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key]) && next[key] && typeof next[key] === 'object' && !Array.isArray(next[key])) {
        next[key] = Object.assign({}, next[key], saved[key]);
      } else if (key in next) {
        next[key] = saved[key];
      }
    });
    next.schemaVersion = 1;
    if (!root.Palace.Assets.scenes[next.sceneId]) next.sceneId = 'outskirts';
    return next;
  }
  function notify(previous, reason) {
    listeners.forEach(function (listener) {
      try { listener(state, previous, reason || 'update'); }
      catch (error) { console.error('[Palace] state listener failed:', error); }
    });
  }
  function update(mutator, reason) {
    var previous = state;
    var draft = clone(state);
    var returned = typeof mutator === 'function' ? mutator(draft) : Object.assign(draft, mutator || {});
    state = returned && typeof returned === 'object' ? returned : draft;
    notify(previous, reason);
    return state;
  }
  function replace(saved, reason) {
    var previous = state;
    state = mergeDefaults(saved);
    notify(previous, reason || 'hydrate');
    return state;
  }

  root.Palace.State = {
    get: function () { return state; },
    snapshot: function () { return clone(state); },
    update: update,
    replace: replace,
    subscribe: function (listener) {
      listeners.add(listener);
      return function () { listeners.delete(listener); };
    }
  };
})(window);
