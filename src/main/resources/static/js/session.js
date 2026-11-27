/* Session page: localStorage, sessionStorage, cookies, IndexedDB. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));

    function dump(storage, target) {
        if (!target) return;
        const entries = [];
        for (let i = 0; i < storage.length; i += 1) {
            const key = storage.key(i);
            entries.push(key + ' = ' + storage.getItem(key));
        }
        target.textContent = entries.length ? entries.join('\n') : '(empty)';
    }

    function safeStorage(kind) {
        try {
            return window[kind];
        } catch (error) {
            return null;
        }
    }

    /* --------------------------------------------------------------- local --- */
    const local = safeStorage('localStorage');
    const localDump = $('#local-dump');
    const localStatus = $('#local-status');

    if (local) {
        dump(local, localDump);
        $('#local-save').addEventListener('click', () => {
            const key = $('#local-key').value.trim();
            if (!key) {
                localStatus.textContent = 'Key is required.';
                return;
            }
            local.setItem(key, $('#local-value').value);
            localStatus.textContent = 'Saved ' + key;
            dump(local, localDump);
            log('localStorage set: ' + key);
        });
        $('#local-read').addEventListener('click', () => {
            const key = $('#local-key').value.trim();
            const value = local.getItem(key);
            localStatus.textContent = value === null ? 'Key not found: ' + key : key + ' = ' + value;
            dump(local, localDump);
            log('localStorage read: ' + key + ' → ' + value);
        });
        $('#local-remove').addEventListener('click', () => {
            const key = $('#local-key').value.trim();
            local.removeItem(key);
            localStatus.textContent = 'Removed ' + key;
            dump(local, localDump);
            log('localStorage remove: ' + key);
        });
        $('#local-clear').addEventListener('click', () => {
            local.clear();
            localStatus.textContent = 'localStorage cleared';
            dump(local, localDump);
            log('localStorage cleared');
        });
    }

    /* ------------------------------------------------------------- session --- */
    const session = safeStorage('sessionStorage');
    const sessionDump = $('#session-dump');
    const sessionStatus = $('#session-status');

    if (session) {
        dump(session, sessionDump);
        $('#session-save').addEventListener('click', () => {
            const key = $('#session-key').value.trim();
            if (!key) {
                sessionStatus.textContent = 'Key is required.';
                return;
            }
            session.setItem(key, $('#session-value').value);
            sessionStatus.textContent = 'Saved ' + key;
            dump(session, sessionDump);
            log('sessionStorage set: ' + key);
        });
        $('#session-read').addEventListener('click', () => {
            const key = $('#session-key').value.trim();
            const value = session.getItem(key);
            sessionStatus.textContent = value === null ? 'Key not found: ' + key : key + ' = ' + value;
            dump(session, sessionDump);
            log('sessionStorage read: ' + key + ' → ' + value);
        });
        $('#session-clear').addEventListener('click', () => {
            session.clear();
            sessionStatus.textContent = 'sessionStorage cleared';
            dump(session, sessionDump);
            log('sessionStorage cleared');
        });
    }

    /* -------------------------------------------------------------- cookie --- */
    const cookieDump = $('#cookie-dump');
    const cookieStatus = $('#cookie-status');

    function paintCookies() {
        cookieDump.textContent = document.cookie || '(no cookies)';
    }

    paintCookies();

    $('#cookie-set').addEventListener('click', () => {
        const name = $('#cookie-name').value.trim();
        const value = encodeURIComponent($('#cookie-value').value);
        if (!name) {
            cookieStatus.textContent = 'Cookie name is required.';
            return;
        }
        document.cookie = name + '=' + value + '; path=/; max-age=3600; SameSite=Lax';
        cookieStatus.textContent = 'Cookie set: ' + name;
        paintCookies();
        log('cookie set: ' + name);
    });
    $('#cookie-read').addEventListener('click', () => {
        cookieStatus.textContent = document.cookie ? 'Read ' + document.cookie.split(';').length + ' cookie(s)' : 'No cookies';
        paintCookies();
        log('cookies read');
    });
    $('#cookie-clear').addEventListener('click', () => {
        const name = $('#cookie-name').value.trim();
        const names = name ? [name] : [];
        if (!names.length) {
            document.cookie.split(';').forEach((part) => {
                const key = part.split('=')[0].trim();
                if (key) names.push(key);
            });
        }
        names.forEach((key) => {
            document.cookie = key + '=; path=/; max-age=0; SameSite=Lax';
        });
        cookieStatus.textContent = names.length ? 'Deleted ' + names.join(', ') : 'Nothing to delete';
        paintCookies();
        log('cookies cleared: ' + names.join(', '));
    });

    /* --------------------------------------------------------------- reload --- */
    const reload = $('#reload-session');
    if (reload) {
        reload.addEventListener('click', () => {
            log('reloading session page');
            window.location.reload();
        });
    }

    /* ------------------------------------------------------------ indexeddb --- */
    const idbStatus = $('#idb-status');
    const idbList = $('#idb-list');
    const DB_NAME = 'playground';
    const STORE = 'records';
    let dbPromise = null;

    function openDb() {
        if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB not supported'));
        if (!dbPromise) {
            dbPromise = new Promise((resolve, reject) => {
                const request = indexedDB.open(DB_NAME, 1);
                request.onupgradeneeded = () => {
                    const db = request.result;
                    if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
                };
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }
        return dbPromise;
    }

    function withStore(mode, fn) {
        return openDb().then((db) => new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, mode);
            const store = tx.objectStore(STORE);
            let result;
            try {
                result = fn(store);
            } catch (error) {
                reject(error);
                return;
            }
            tx.oncomplete = () => resolve(result);
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        }));
    }

    function paintRecords() {
        if (!idbList) return Promise.resolve();
        return withStore('readonly', (store) => {
            const request = store.getAll();
            const keysRequest = store.getAllKeys();
            return new Promise((resolve) => {
                request.onsuccess = () => {
                    const values = request.result;
                    keysRequest.onsuccess = () => {
                        const keys = keysRequest.result;
                        idbList.innerHTML = '';
                        if (!values.length) {
                            idbList.innerHTML = '<li><span class="muted">Nothing stored yet.</span></li>';
                        } else {
                            values.forEach((value, i) => {
                                const li = document.createElement('li');
                                li.setAttribute('data-testid', 'idb-record');
                                li.innerHTML = '<span><strong></strong> <span class="tiny muted"></span></span><span class="badge badge-sky">stored</span>';
                                li.querySelector('strong').textContent = String(keys[i]);
                                li.querySelector('.tiny').textContent = '· ' + String(value);
                                idbList.appendChild(li);
                            });
                        }
                        resolve();
                    };
                };
                request.onerror = () => resolve();
            });
        });
    }

    const idbSave = $('#idb-save');
    if (idbSave) {
        idbSave.addEventListener('click', () => {
            const key = $('#idb-key').value.trim();
            const value = $('#idb-value').value;
            if (!key) {
                idbStatus.textContent = 'Key is required.';
                return;
            }
            idbStatus.textContent = 'Writing…';
            withStore('readwrite', (store) => store.put(value, key))
                .then(() => {
                    idbStatus.textContent = 'Saved ' + key;
                    log('IndexedDB put: ' + key + ' = ' + value);
                    return paintRecords();
                })
                .catch((error) => {
                    idbStatus.textContent = 'IndexedDB error: ' + error.message;
                    log('IndexedDB error: ' + error.message);
                });
        });

        $('#idb-read').addEventListener('click', () => {
            idbStatus.textContent = 'Reading…';
            paintRecords()
                .then(() => { idbStatus.textContent = 'Records loaded'; log('IndexedDB records loaded'); })
                .catch((error) => {
                    idbStatus.textContent = 'IndexedDB error: ' + error.message;
                    log('IndexedDB error: ' + error.message);
                });
        });

        $('#idb-clear').addEventListener('click', () => {
            withStore('readwrite', (store) => store.clear())
                .then(() => {
                    idbStatus.textContent = 'Store cleared';
                    log('IndexedDB store cleared');
                    return paintRecords();
                })
                .catch((error) => {
                    idbStatus.textContent = 'IndexedDB error: ' + error.message;
                });
        });

        paintRecords().catch(() => { /* private mode / unsupported */ });
    }
})();
