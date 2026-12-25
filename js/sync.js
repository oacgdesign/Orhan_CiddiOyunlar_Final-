// ============================================================================
// Senkronizasyon Katmanı:
//   1) Firebase Realtime DB (firebase-config.js doldurulduğunda otomatik aktif)
//   2) Yerel Tarayıcı Sekme Senkronu (BroadcastChannel + localStorage — kurulumsuz test)
//   3) Offline Sınıf Yedeği (bağlantı yoksa sessiz + erişim kodlu yedek akış)
// ============================================================================
(function () {
  function getOrCreateClientId() {
    const key = 'aktif_dinleme_anon_client_id';
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = 'u_' + Math.random().toString(36).slice(2, 9);
      sessionStorage.setItem(key, id);
    }
    return id;
  }

  function storageKey(roomId, suffix) {
    return 'aktif_dinleme_room_' + roomId + '_' + suffix;
  }

  function createSync(options) {
    const roomId = (options && options.roomId ? String(options.roomId) : 'SINIF1').toUpperCase();
    const clientId = getOrCreateClientId();
    const stateListeners = [];
    const submissionListeners = [];
    const connListeners = [];

    let serverOffsetMs = 0;
    let mode = 'local-tab';

    const notifyConn = (status) => {
      connListeners.forEach((fn) => {
        try { fn(status); } catch (e) { console.error(e); }
      });
    };

    const notifyState = (st) => {
      stateListeners.forEach((fn) => {
        try { fn(st); } catch (e) { console.error(e); }
      });
    };

    const notifySubmissions = (allSubs) => {
      submissionListeners.forEach((fn) => {
        try { fn(allSubs); } catch (e) { console.error(e); }
      });
    };

    // --- 1. Firebase Modu (İleride firebase-config.js doldurulunca devreye girer) ---
    const hasFirebaseConfig =
      window.FIREBASE_CONFIG &&
      typeof window.FIREBASE_CONFIG === 'object' &&
      Boolean(window.FIREBASE_CONFIG.databaseURL) &&
      typeof window.firebase !== 'undefined' &&
      typeof window.firebase.database === 'function';

    if (hasFirebaseConfig) {
      try {
        if (!window.firebase.apps || window.firebase.apps.length === 0) {
          window.firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        const db = window.firebase.database();
        mode = 'firebase';

        let connStatus = 'connecting';
        let everConnected = false;

        db.ref('.info/serverTimeOffset').on('value', (snap) => {
          serverOffsetMs = Number(snap.val() || 0);
        });

        db.ref('.info/connected').on('value', (snap) => {
          const isConn = Boolean(snap.val());
          if (isConn) {
            everConnected = true;
            connStatus = 'connected';
          } else {
            connStatus = everConnected ? 'disconnected' : 'connecting';
          }
          notifyConn(connStatus);
        });

        // 6 saniye içinde Firebase WebSocket bağlanamazsa (okul güvenlik duvarı engeli vb.) açıkça bildir
        setTimeout(() => {
          if (!everConnected) {
            connStatus = 'blocked';
            notifyConn(connStatus);
          }
        }, 6000);

        const stateRef = db.ref('rooms/' + roomId + '/state');
        const subsRef = db.ref('rooms/' + roomId + '/submissions');
        let latestState = null;
        let latestSubs = null;

        stateRef.on('value', (snap) => {
          const val = snap.val();
          if (val) {
            latestState = val;
            notifyState(val);
          }
        });

        subsRef.on('value', (snap) => {
          latestSubs = snap.val() || {};
          notifySubmissions(latestSubs);
        });

        return {
          mode,
          roomId,
          clientId,
          getServerNow: () => Date.now() + serverOffsetMs,
          publishRoomState: (stateObj) => {
            const payload = Object.assign({}, stateObj, {
              updatedAt: Date.now() + serverOffsetMs
            });
            return stateRef.set(payload);
          },
          submitResult: (phase, scenarioId, resultObj) => {
            return db
              .ref('rooms/' + roomId + '/submissions/p' + phase + '/' + scenarioId + '/' + clientId)
              .set(resultObj);
          },
          clearSubmissions: () => subsRef.remove(),
          onRoomState: (cb) => {
            stateListeners.push(cb);
            if (latestState) setTimeout(() => cb(latestState), 0);
          },
          onSubmissions: (cb) => {
            submissionListeners.push(cb);
            if (latestSubs !== null) setTimeout(() => cb(latestSubs), 0);
          },
          onConnectionChange: (cb) => {
            connListeners.push(cb);
            setTimeout(() => cb(connStatus), 0);
          }
        };
      } catch (err) {
        console.warn('Firebase başlatılamadı, yerel senkron moduna düşülüyor:', err);
      }
    }

    // --- 2. Yerel Sekme Senkronu (Firebase olmadan aynı bilgisayarda canlı test) ---
    const channelName = 'aktif_dinleme_sync_' + roomId;
    const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(channelName) : null;
    mode = bc ? 'local-tab' : 'offline';

    function readLocalState() {
      try {
        const raw = localStorage.getItem(storageKey(roomId, 'state'));
        return raw ? JSON.parse(raw) : null;
      } catch (_e) {
        return null;
      }
    }

    function readLocalSubs() {
      try {
        const raw = localStorage.getItem(storageKey(roomId, 'subs'));
        return raw ? JSON.parse(raw) : {};
      } catch (_e) {
        return {};
      }
    }

    function broadcast(msg) {
      if (bc) {
        try { bc.postMessage(msg); } catch (_e) {}
      }
    }

    if (bc) {
      bc.onmessage = (ev) => {
        if (!ev.data) return;
        if (ev.data.type === 'state') notifyState(ev.data.payload);
        if (ev.data.type === 'subs') notifySubmissions(ev.data.payload);
      };
    }

    window.addEventListener('storage', (ev) => {
      if (ev.key === storageKey(roomId, 'state') && ev.newValue) {
        try { notifyState(JSON.parse(ev.newValue)); } catch (_e) {}
      }
      if (ev.key === storageKey(roomId, 'subs') && ev.newValue) {
        try { notifySubmissions(JSON.parse(ev.newValue)); } catch (_e) {}
      }
    });

    return {
      mode,
      roomId,
      clientId,
      getServerNow: () => Date.now(),
      publishRoomState: (stateObj) => {
        const payload = Object.assign({}, stateObj, { updatedAt: Date.now() });
        try {
          localStorage.setItem(storageKey(roomId, 'state'), JSON.stringify(payload));
        } catch (_e) {}
        broadcast({ type: 'state', payload });
        notifyState(payload);
        return Promise.resolve();
      },
      submitResult: (phase, scenarioId, resultObj) => {
        const all = readLocalSubs();
        const pKey = 'p' + phase;
        if (!all[pKey]) all[pKey] = {};
        if (!all[pKey][scenarioId]) all[pKey][scenarioId] = {};
        all[pKey][scenarioId][clientId] = resultObj;
        try {
          localStorage.setItem(storageKey(roomId, 'subs'), JSON.stringify(all));
        } catch (_e) {}
        broadcast({ type: 'subs', payload: all });
        notifySubmissions(all);
        return Promise.resolve();
      },
      clearSubmissions: () => {
        try {
          localStorage.removeItem(storageKey(roomId, 'subs'));
        } catch (_e) {}
        broadcast({ type: 'subs', payload: {} });
        notifySubmissions({});
        return Promise.resolve();
      },
      onRoomState: (cb) => {
        stateListeners.push(cb);
        const existing = readLocalState();
        if (existing) setTimeout(() => cb(existing), 30);
      },
      onSubmissions: (cb) => {
        submissionListeners.push(cb);
        setTimeout(() => cb(readLocalSubs()), 30);
      },
      onConnectionChange: (cb) => {
        setTimeout(() => cb(mode), 0);
      }
    };
  }

  /**
   * submissions nesnesinden belirli bir fazın düz dizi çıktısını verir
   */
  function flattenPhaseSubmissions(allSubs, phase) {
    const pKey = 'p' + phase;
    const phaseObj = (allSubs && allSubs[pKey]) || {};
    const out = [];
    Object.keys(phaseObj).forEach((scId) => {
      const clients = phaseObj[scId] || {};
      Object.keys(clients).forEach((cid) => {
        out.push(clients[cid]);
      });
    });
    return out;
  }

  function countScenarioSubmissions(allSubs, phase, scenarioId) {
    const pKey = 'p' + phase;
    const scObj = allSubs && allSubs[pKey] && allSubs[pKey][scenarioId];
    return scObj ? Object.keys(scObj).length : 0;
  }

  window.ActiveSync = {
    createSync,
    flattenPhaseSubmissions,
    countScenarioSubmissions
  };
})();
