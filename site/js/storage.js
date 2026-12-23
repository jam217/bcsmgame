(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  var KEY = root.Palace.Config.storageKey;
  var memoryFallback = { slots: {}, lastSession: null };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function readStore() {
    try {
      var raw = root.localStorage.getItem(KEY);
      if (!raw) return clone(memoryFallback);
      var parsed = JSON.parse(raw);
      return {
        slots: parsed && parsed.slots && typeof parsed.slots === 'object' ? parsed.slots : {},
        lastSession: parsed && parsed.lastSession ? parsed.lastSession : null
      };
    } catch (error) {
      console.warn('[Palace] local storage unavailable:', error);
      return clone(memoryFallback);
    }
  }
  function writeStore(store) {
    memoryFallback = clone(store);
    try {
      root.localStorage.setItem(KEY, JSON.stringify(store));
      return true;
    } catch (error) {
      console.warn('[Palace] save failed:', error);
      return false;
    }
  }
  function stamp() { return new Date().toISOString(); }
  function saveSession(state) {
    var store = readStore();
    store.lastSession = { state: clone(state), savedAt: stamp() };
    return writeStore(store);
  }
  function saveSlot(slotId, state) {
    var store = readStore();
    store.slots[String(slotId)] = { state: clone(state), savedAt: stamp() };
    return writeStore(store);
  }
  function loadSlot(slotId) {
    var slot = readStore().slots[String(slotId)];
    return slot && slot.state ? clone(slot.state) : null;
  }
  function getLatest() {
    var store = readStore();
    var latest = store.lastSession;
    Object.keys(store.slots).forEach(function (id) {
      var candidate = store.slots[id];
      if (candidate && candidate.state && (!latest || String(candidate.savedAt) > String(latest.savedAt))) latest = candidate;
    });
    return latest && latest.state ? clone(latest.state) : null;
  }
  function requestPersistence() {
    try {
      if (root.navigator && root.navigator.storage && typeof root.navigator.storage.persist === 'function') {
        return root.navigator.storage.persist().catch(function () { return false; });
      }
    } catch (error) {
      console.warn('[Palace] persistent storage request unavailable:', error);
    }
    return Promise.resolve(false);
  }
  function makeExport(state) {
    return {
      format: 'palace-avg-save',
      version: 1,
      exportedAt: stamp(),
      state: clone(state)
    };
  }
  function readImportObject(value) {
    if (!value || typeof value !== 'object') throw new Error('文件内容不是有效的存档对象。');
    var data = value.format === 'palace-avg-save' ? value.state : value;
    if (!data || typeof data !== 'object' || !data.sceneId || !data.settings) {
      throw new Error('未找到可识别的游戏状态。');
    }
    return clone(data);
  }
  function getSlots() { return clone(readStore().slots); }

  root.Palace.Storage = {
    readStore: readStore,
    saveSession: saveSession,
    saveSlot: saveSlot,
    loadSlot: loadSlot,
    getLatest: getLatest,
    getSlots: getSlots,
    requestPersistence: requestPersistence,
    makeExport: makeExport,
    readImportObject: readImportObject
  };
})(window);
