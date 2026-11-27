/* Dropdowns page behaviour: hover state, checkable menus, custom select, context menu. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));

    /* --------------------------------------------------------- hover a11y --- */
    $$('.hover-menu, .mega-wrap').forEach((wrap) => {
        const trigger = $('.hover-trigger', wrap);
        if (!trigger) return;
        const set = (open) => trigger.setAttribute('aria-expanded', String(open));
        wrap.addEventListener('mouseenter', () => {
            set(true);
            log('hover opened: ' + trigger.textContent.trim().replace('▾', '').trim());
        });
        wrap.addEventListener('mouseleave', () => set(false));
        wrap.addEventListener('focusin', () => set(true));
        wrap.addEventListener('focusout', (event) => {
            if (!wrap.contains(event.relatedTarget)) set(false);
        });
    });

    $$('[data-submenu-trigger]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            const item = trigger.closest('.hover-item');
            const open = item.classList.toggle('is-open');
            log('submenu ' + (open ? 'pinned' : 'unpinned') + ': ' + trigger.textContent.trim());
        });
    });

    /* ------------------------------------------------------ hover reveal --- */
    const revealCard = $('#reveal-card');
    if (revealCard) {
        const action = $('.reveal-action', revealCard);
        revealCard.addEventListener('mouseenter', () => { if (action) action.style.opacity = '1'; });
        revealCard.addEventListener('mouseleave', () => { if (action) action.style.opacity = '0'; });
    }

    /* ------------------------------------------------------ checkable menu --- */
    const checkableMenu = $('[data-testid="checkable-menu"]');
    if (checkableMenu) {
        const paint = () => {
            const items = $$('[data-checkable]', checkableMenu);
            const on = items.filter((item) => item.getAttribute('aria-checked') === 'true').length;
            const state = $('#checkable-state');
            if (state) state.textContent = on + ' of ' + items.length + ' columns visible';
        };
        $$('[data-checkable]', checkableMenu).forEach((item) => {
            item.addEventListener('click', (event) => {
                event.stopPropagation();
                const next = item.getAttribute('aria-checked') !== 'true';
                item.setAttribute('aria-checked', String(next));
                log('column ' + item.textContent.trim() + ': ' + (next ? 'shown' : 'hidden'));
                paint();
            });
        });
        paint();
    }

    /* ---------------------------------------------------------- radio menu --- */
    const densityTrigger = $('[data-testid="density-trigger"]');
    $$('[data-radio-item]').forEach((item) => {
        item.addEventListener('click', (event) => {
            event.stopPropagation();
            $$('[data-radio-item]').forEach((other) => other.setAttribute('aria-checked', 'false'));
            item.setAttribute('aria-checked', 'true');
            if (densityTrigger) densityTrigger.textContent = 'Row density: ' + item.textContent.trim() + ' ▾';
            log('density selected: ' + item.textContent.trim());
        });
    });

    /* -------------------------------------------------------- custom select --- */
    $$('[data-select]').forEach((root) => {
        const label = $('[data-select-label]', root);
        const value = $('[data-select-value]', root);
        const state = root.parentElement ? $('[id$="-state"]', root.parentElement) : null;
        $$('[role="option"]', root).forEach((option) => {
            option.addEventListener('click', () => {
                $$('[role="option"]', root).forEach((o) => o.setAttribute('aria-selected', 'false'));
                option.setAttribute('aria-selected', 'true');
                label.textContent = option.childNodes[0].textContent.trim();
                if (value) {
                    value.value = option.dataset.value;
                    value.dispatchEvent(new Event('change', { bubbles: true }));
                }
                root.classList.remove('is-open');
                const trigger = $('[data-menu-trigger]', root);
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
                log('custom select: ' + option.dataset.value);
            });
            option.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    option.click();
                }
            });
        });
    });

    const customState = $('#custom-select-state');
    if (customState) {
        const hidden = $('[data-select-value]');
        if (hidden) {
            hidden.addEventListener('change', () => {
                customState.textContent = hidden.value ? 'Selected: ' + hidden.value : 'No plan selected';
            });
        }
    }

    /* ------------------------------------------------------------- native --- */
    const language = $('#language-select');
    if (language) {
        language.addEventListener('change', () => {
            const state = $('#language-state');
            if (state) state.textContent = 'Selected: ' + (language.value || '(empty)');
            log('language: ' + language.value);
        });
    }

    const frameworks = $('#frameworks');
    if (frameworks) {
        frameworks.addEventListener('change', () => {
            const state = $('#frameworks-state');
            if (state) state.textContent = frameworks.selectedOptions.length + ' option(s) selected';
            log('frameworks: ' + Array.from(frameworks.selectedOptions).map((o) => o.value).join(', '));
        });
    }

    /* --------------------------------------------------------- context menu --- */
    const contextArea = $('#context-area');
    const contextMenu = $('#context-menu-list');
    const contextResult = $('#context-result');
    let contextOpenedAt = 0;

    function hideContext() {
        if (contextMenu) contextMenu.style.display = 'none';
    }

    if (contextArea && contextMenu) {
        contextArea.addEventListener('contextmenu', (event) => {
            event.preventDefault();
            contextMenu.style.display = 'block';
            contextOpenedAt = Date.now();
            contextMenu.style.left = '0px';
            contextMenu.style.top = '0px';
            const rect = contextMenu.getBoundingClientRect();
            const left = Math.min(event.clientX, window.innerWidth - rect.width - 8);
            const top = Math.min(event.clientY, window.innerHeight - rect.height - 8);
            contextMenu.style.left = Math.max(8, left) + 'px';
            contextMenu.style.top = Math.max(8, top) + 'px';
            log('context menu opened at ' + event.clientX + ',' + event.clientY);
        });

        $$('[data-context-action]', contextMenu).forEach((item) => {
            item.addEventListener('click', () => {
                const action = item.getAttribute('data-context-action');
                if (contextResult) contextResult.textContent = 'Context action: ' + action;
                log('context action: ' + action);
                if (window.PG && PG.toast) PG.toast('Context action: ' + action, action === 'delete' ? 'danger' : 'info');
                hideContext();
            });
        });

        document.addEventListener('click', (event) => {
            if (!contextMenu.contains(event.target)) hideContext();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') hideContext();
        });
        // Ignore the scroll event that some agents (and Playwright's scroll-into-view)
        // fire in the same tick as the right-click, otherwise the menu closes instantly.
        window.addEventListener('scroll', () => {
            if (Date.now() - contextOpenedAt > 350) hideContext();
        }, { passive: true });
        window.addEventListener('resize', hideContext);
    }

    /* ----------------------------------------------------- close after pick --- */
    document.addEventListener('click', (event) => {
        const item = event.target.closest('.menu-item');
        if (!item) return;
        if (item.hasAttribute('data-checkable') || item.hasAttribute('data-radio-item')) return;
        if (item.getAttribute('role') === 'option') return;
        if (item.classList.contains('menu-title')) return;
        const menu = item.closest('.menu');
        if (!menu) return;
        menu.classList.remove('is-open');
        const trigger = $('[data-menu-trigger]', menu);
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        log('menu item picked: ' + item.textContent.trim());
    });
})();
