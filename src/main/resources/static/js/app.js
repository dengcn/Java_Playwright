/* ==========================================================================
   Shared playground behaviour. No framework, no build step.
   Exposes window.PG for the inline demos.
   ========================================================================== */
(function () {
    'use strict';

    const PG = window.PG = window.PG || {};
    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const isVisible = (el) => !!el && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);

    /* ---------------------------------------------------- testid highlighter */
    const testidToggle = $('#toggle-testids');
    function applyTestidOutline(show) {
        document.body.classList.toggle('show-testids', show);
        if (testidToggle) testidToggle.setAttribute('aria-pressed', String(show));
    }
    let showTestids = false;
    try { showTestids = localStorage.getItem('pg:show-testids') === '1'; } catch (e) { /* ignore */ }
    applyTestidOutline(showTestids);
    if (testidToggle) {
        testidToggle.addEventListener('click', () => {
            showTestids = !showTestids;
            try { localStorage.setItem('pg:show-testids', showTestids ? '1' : '0'); } catch (e) { /* ignore */ }
            applyTestidOutline(showTestids);
        });
    }

    /* --------------------------------------------------------- event logger */
    PG.log = function (message) {
        const targets = $$('[data-log-body]');
        console.debug('[playground]', message);
        if (!targets.length) return;
        const now = new Date();
        const stamp = now.toTimeString().slice(0, 8);
        targets.forEach((target) => {
            const row = document.createElement('div');
            row.className = 'row';
            row.innerHTML = '<span class="t"></span><span class="m"></span>';
            row.querySelector('.t').textContent = stamp;
            row.querySelector('.m').textContent = message;
            target.prepend(row);
            while (target.children.length > 80) target.lastElementChild.remove();
        });
    };

    /* --------------------------------------------------------------- toasts */
    function stack() {
        let el = $('#toast-stack');
        if (!el) {
            el = document.createElement('div');
            el.id = 'toast-stack';
            el.className = 'toast-stack';
            el.setAttribute('aria-live', 'polite');
            document.body.appendChild(el);
        }
        return el;
    }

    PG.toast = function (message, type, timeout) {
        const el = document.createElement('div');
        el.className = 'toast' + (type ? ' toast-' + type : '');
        el.setAttribute('role', 'status');
        el.setAttribute('data-testid', 'toast');
        const icon = type === 'ok' ? '✓' : type === 'danger' ? '✕' : type === 'warn' ? '!' : 'i';
        el.innerHTML = '<span aria-hidden="true"></span><div class="toast-body"></div>' +
            '<button class="toast-close" type="button" aria-label="Dismiss notification">×</button>';
        el.querySelector('span').textContent = icon;
        el.querySelector('.toast-body').textContent = message;
        el.querySelector('.toast-close').addEventListener('click', () => el.remove());
        stack().appendChild(el);
        const ms = typeof timeout === 'number' ? timeout : 3500;
        if (ms > 0) setTimeout(() => el.remove(), ms);
        return el;
    };

    /* ----------------------------------------------------------- menu logic */
    function closeMenus(except) {
        $$('.menu.is-open').forEach((menu) => {
            if (except && menu.contains(except)) return;
            menu.classList.remove('is-open');
            const trigger = $('[data-menu-trigger]', menu);
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
        $$('.nav-item.is-open').forEach((item) => {
            if (except && item.contains(except)) return;
            item.classList.remove('is-open');
            const t = $('.nav-trigger', item);
            if (t) t.setAttribute('aria-expanded', 'false');
        });
        $$('.hover-menu.is-open, .mega-wrap.is-open').forEach((menu) => {
            if (except && menu.contains(except)) return;
            menu.classList.remove('is-open');
        });
        $$('.popover.is-open').forEach((pop) => {
            if (except && pop.contains(except)) return;
            pop.classList.remove('is-open');
            const trigger = $('[data-popover-toggle="' + pop.id + '"]');
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
    }

    document.addEventListener('click', function (event) {
        const trigger = event.target.closest('[data-menu-trigger]');
        if (trigger) {
            event.preventDefault();
            const menu = trigger.closest('.menu');
            const isOpen = menu.classList.toggle('is-open');
            trigger.setAttribute('aria-expanded', String(isOpen));
            closeMenus(menu);
            PG.log('menu ' + (isOpen ? 'opened' : 'closed') + ': ' + (trigger.textContent || '').trim());
            return;
        }

        const navTrigger = event.target.closest('.nav-trigger');
        if (navTrigger) {
            const item = navTrigger.closest('.nav-item');
            const open = item.classList.toggle('is-open');
            navTrigger.setAttribute('aria-expanded', String(open));
            closeMenus(item);
            return;
        }

        const popTrigger = event.target.closest('[data-popover-toggle]');
        if (popTrigger) {
            const pop = document.getElementById(popTrigger.getAttribute('data-popover-toggle'));
            if (pop) {
                const open = pop.classList.toggle('is-open');
                popTrigger.setAttribute('aria-expanded', String(open));
                closeMenus(pop);
            }
            return;
        }

        if (!event.target.closest('.menu, .nav-item, .popover, .hover-menu, .mega-wrap')) {
            closeMenus();
        }
    });

    // Keep hover menus open after a click inside them (touch / test friendliness).
    $$('.hover-menu > .hover-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
            const menu = btn.closest('.hover-menu');
            const open = menu.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(open));
            PG.log('hover menu ' + (open ? 'pinned' : 'unpinned'));
        });
    });
    $$('.mega-wrap > [data-mega-trigger]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const wrap = btn.closest('.mega-wrap');
            const open = wrap.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(open));
        });
    });

    /* --------------------------------------------------------------- modals */
    const lastFocus = new WeakMap();

    PG.openModal = function (id) {
        const modal = document.getElementById(id);
        if (!modal) return null;
        lastFocus.set(modal, document.activeElement);
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const focusTarget = $('[data-autofocus]', modal) || $('button, [href], input, select, textarea', modal);
        setTimeout(() => focusTarget && focusTarget.focus(), 30);
        PG.log('modal opened: ' + id);
        return modal;
    };

    PG.closeModal = function (id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (!$$('.modal-backdrop.is-open').length && !$$('.drawer.is-open').length) {
            document.body.style.overflow = '';
        }
        const previous = lastFocus.get(modal);
        if (previous && isVisible(previous)) previous.focus();
        PG.log('modal closed: ' + id);
    };

    PG.openDrawer = function (id) {
        const drawer = document.getElementById(id);
        if (!drawer) return null;
        lastFocus.set(drawer, document.activeElement);
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        const scrim = $('[data-scrim-for="' + id + '"]');
        if (scrim) scrim.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        const target = $('[data-autofocus]', drawer) || $('button, [href], input', drawer);
        setTimeout(() => target && target.focus(), 30);
        PG.log('drawer opened: ' + id);
        return drawer;
    };

    PG.closeDrawer = function (id) {
        const drawer = document.getElementById(id);
        if (!drawer) return;
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        const scrim = $('[data-scrim-for="' + id + '"]');
        if (scrim) scrim.classList.remove('is-open');
        if (!$$('.modal-backdrop.is-open').length && !$$('.drawer.is-open').length) {
            document.body.style.overflow = '';
        }
        const previous = lastFocus.get(drawer);
        if (previous && isVisible(previous)) previous.focus();
    };

    document.addEventListener('click', function (event) {
        const opener = event.target.closest('[data-open-modal]');
        if (opener) {
            event.preventDefault();
            PG.openModal(opener.getAttribute('data-open-modal'));
            return;
        }
        const closer = event.target.closest('[data-close-modal]');
        if (closer) {
            event.preventDefault();
            PG.closeModal(closer.getAttribute('data-close-modal') || closer.closest('.modal-backdrop').id);
            return;
        }
        const drawerOpener = event.target.closest('[data-open-drawer]');
        if (drawerOpener) {
            event.preventDefault();
            PG.openDrawer(drawerOpener.getAttribute('data-open-drawer'));
            return;
        }
        const drawerCloser = event.target.closest('[data-close-drawer]');
        if (drawerCloser) {
            event.preventDefault();
            PG.closeDrawer(drawerCloser.getAttribute('data-close-drawer') || drawerCloser.closest('.drawer').id);
            return;
        }
        if (event.target.classList.contains('modal-backdrop')) {
            PG.closeModal(event.target.id);
        }
        if (event.target.classList.contains('scrim')) {
            const id = event.target.getAttribute('data-scrim-for');
            if (id) PG.closeDrawer(id);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        const openModalEls = $$('.modal-backdrop.is-open');
        if (openModalEls.length) {
            const top = openModalEls.sort((a, b) => (+a.dataset.level || 1) - (+b.dataset.level || 1)).pop();
            PG.closeModal(top.id);
            return;
        }
        const drawer = $$('.drawer.is-open').pop();
        if (drawer) { PG.closeDrawer(drawer.id); return; }
        const menu = $$('.menu.is-open, .nav-item.is-open, .hover-menu.is-open, .mega-wrap.is-open, .popover.is-open').pop();
        if (menu) {
            menu.classList.remove('is-open');
            const trigger = $('[aria-expanded="true"]', menu);
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        }
    });

    /* ---------------------------------------------------------------- tabs */
    function initTabs(root) {
        const tabs = $$('[role="tab"]', root);
        const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
        if (!tabs.length) return;

        function select(index, focus) {
            tabs.forEach((tab, i) => {
                const active = i === index;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
                if (panels[i]) panels[i].hidden = !active;
            });
            if (focus) tabs[index].focus();
            const label = (tabs[index].textContent || '').trim();
            PG.log('tab selected: ' + label);
            root.dispatchEvent(new CustomEvent('pg:tabchange', { detail: { index: index, label: label } }));
        }

        tabs.forEach((tab, i) => {
            tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
            tab.addEventListener('click', () => select(i, false));
            tab.addEventListener('keydown', (event) => {
                let next = null;
                if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
                if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
                if (event.key === 'Home') next = 0;
                if (event.key === 'End') next = tabs.length - 1;
                if (next !== null) { event.preventDefault(); select(next, true); }
            });
        });
    }
    $$('[data-tabs]').forEach(initTabs);
    PG.initTabs = initTabs;

    /* ----------------------------------------------------------- copy / misc */
    document.addEventListener('click', function (event) {
        const copyBtn = event.target.closest('[data-copy]');
        if (copyBtn) {
            let text = copyBtn.getAttribute('data-copy');
            const from = copyBtn.getAttribute('data-copy-from');
            if (from) {
                const source = document.querySelector(from);
                text = source ? (source.value !== undefined ? source.value : source.textContent) : '';
            }
            if (navigator.clipboard && text) {
                navigator.clipboard.writeText(text).then(
                    () => PG.toast('Copied to clipboard: ' + text, 'ok', 2200),
                    () => PG.toast('Clipboard permission denied', 'warn')
                );
            } else {
                PG.toast('Copied (fallback): ' + text, 'ok', 2200);
            }
            PG.log('copied: ' + text);
            return;
        }

        const closeAlert = event.target.closest('[data-dismiss="alert"]');
        if (closeAlert) {
            const alert = closeAlert.closest('.alert');
            if (alert) { alert.remove(); PG.log('alert dismissed'); }
            return;
        }

        const toastBtn = event.target.closest('[data-toast]');
        if (toastBtn) {
            PG.toast(toastBtn.getAttribute('data-toast'), toastBtn.getAttribute('data-toast-type') || 'info');
        }
    });

    /* ------------------------------------------------------------- annual UI */
    $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

    PG.$ = $;
    PG.$$ = $$;
})();
