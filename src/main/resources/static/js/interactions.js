/* Interactions page: mouse, context menu, splitter, keyboard, scrolling. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    /* -------------------------------------------------------------- click pad --- */
    const pad = $('#click-pad');
    if (pad) {
        let clicks = 0;
        const title = $('#click-title');
        const detail = $('#click-detail');
        const emoji = $('#click-emoji');

        const paint = (event) => {
            clicks += 1;
            title.textContent = clicks === 1 ? '1 click' : clicks + ' clicks';
            detail.textContent = clicks + ' click(s) · x=' + Math.round(event.clientX) + ', y=' + Math.round(event.clientY);
        };

        pad.addEventListener('click', (event) => {
            paint(event);
            log('pad click at ' + Math.round(event.clientX) + ',' + Math.round(event.clientY));
        });
        pad.addEventListener('dblclick', (event) => {
            pad.style.background = 'linear-gradient(135deg,#eef2ff,#e0f2fe)';
            emoji.textContent = '✨';
            title.textContent = 'Double-clicked!';
            const state = $('#dbl-state');
            if (state) state.textContent = 'double-click: registered';
            log('pad double-click');
            toast('Double-click registered', 'ok');
        });
        pad.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                pad.dispatchEvent(new MouseEvent('click', { clientX: 0, clientY: 0, bubbles: true }));
            }
        });
        $('#reset-clicks').addEventListener('click', () => {
            clicks = 0;
            pad.style.background = '#fbfcff';
            emoji.textContent = '🖱️';
            title.textContent = 'Click me';
            detail.textContent = '0 clicks · no coordinates yet';
            $('#dbl-state').textContent = 'double-click: idle';
            log('click counter reset');
        });
    }

    /* ----------------------------------------------------------- hover card --- */
    const hoverCard = $('#hover-card');
    if (hoverCard) {
        const state = $('#hover-card-state');
        const spinner = $('#hover-spinner');
        hoverCard.addEventListener('mouseenter', () => {
            state.textContent = 'state: hovered';
            hoverCard.style.background = 'var(--brand-soft)';
            spinner.hidden = false;
            log('hover card enter');
            setTimeout(() => {
                spinner.hidden = true;
                state.textContent = 'state: hovered (details loaded)';
            }, 500);
        });
        hoverCard.addEventListener('mouseleave', () => {
            state.textContent = 'state: idle';
            hoverCard.style.background = '';
            spinner.hidden = true;
            log('hover card leave');
        });
    }

    /* --------------------------------------------------------- context board --- */
    const board = $('#context-board');
    const boardMenu = $('#context-menu-board');
    const boardResult = $('#board-result');
    let boardOpenedAt = 0;

    const hideBoardMenu = () => {
        if (boardMenu) boardMenu.style.display = 'none';
    };

    if (board && boardMenu) {
        board.addEventListener('contextmenu', (event) => {
            event.preventDefault();
            boardMenu.style.display = 'block';
            boardOpenedAt = Date.now();
            boardMenu.style.left = '0px';
            boardMenu.style.top = '0px';
            const rect = boardMenu.getBoundingClientRect();
            boardMenu.style.left = Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8)) + 'px';
            boardMenu.style.top = Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8)) + 'px';
            log('board context menu opened');
        });
        $$('[data-board-action]', boardMenu).forEach((item) => {
            item.addEventListener('click', () => {
                const action = item.getAttribute('data-board-action');
                if (boardResult) boardResult.textContent = 'Board action: ' + action;
                log('board action: ' + action);
                hideBoardMenu();
            });
        });
        document.addEventListener('click', (event) => {
            if (!boardMenu.contains(event.target)) hideBoardMenu();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') hideBoardMenu();
        });
        // Ignore the scroll event that Playwright's scroll-into-view can fire in the
        // same tick as the right-click; it would otherwise close the menu at once.
        window.addEventListener('scroll', () => {
            if (Date.now() - boardOpenedAt > 350) hideBoardMenu();
        }, { passive: true });
    }

    /* ------------------------------------------------------------ backlog order --- */
    const backlog = $('#backlog');
    if (backlog) {
        const output = $('#backlog-order');
        const update = () => {
            const order = $$('li', backlog).map((li) => li.dataset.id);
            if (output) output.textContent = 'Order: ' + order.join(' → ');
            $$('li', backlog).forEach((li, i) => {
                const counter = $('.order', li);
                if (counter) counter.textContent = String(i + 1);
            });
            log('backlog order: ' + order.join(' → '));
        };
        new MutationObserver(update).observe(backlog, { childList: true });
        update();
    }

    /* --------------------------------------------------------------- splitter --- */
    const split = $('#split');
    const handle = $('#split-handle');
    if (split && handle) {
        const label = $('#split-width');
        let dragging = false;
        let startX = 0;
        let startWidth = 0;

        const apply = (width) => {
            const max = Math.max(160, split.clientWidth - 140);
            const clamped = Math.min(max, Math.max(120, width));
            split.style.gridTemplateColumns = clamped + 'px 12px 1fr';
            handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
            if (label) label.textContent = 'left: ' + Math.round((clamped / split.clientWidth) * 100) + '%';
        };

        handle.addEventListener('pointerdown', (event) => {
            dragging = true;
            startX = event.clientX;
            startWidth = $('#split-left').getBoundingClientRect().width;
            handle.setPointerCapture(event.pointerId);
            log('splitter drag started at ' + Math.round(startWidth) + 'px');
            event.preventDefault();
        });
        handle.addEventListener('pointermove', (event) => {
            if (!dragging) return;
            apply(startWidth + (event.clientX - startX));
        });
        handle.addEventListener('pointerup', (event) => {
            if (!dragging) return;
            dragging = false;
            handle.releasePointerCapture(event.pointerId);
            log('splitter drag ended');
        });
        handle.addEventListener('keydown', (event) => {
            const current = $('#split-left').getBoundingClientRect().width;
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                apply(current - 24);
                log('splitter keyboard: left');
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                apply(current + 24);
                log('splitter keyboard: right');
            }
        });
        $('#split-reset').addEventListener('click', () => {
            split.style.gridTemplateColumns = '1fr 12px 1fr';
            if (label) label.textContent = 'left: 50%';
            log('splitter reset');
        });
        apply(split.clientWidth / 2);
    }

    /* --------------------------------------------------------------- keyboard --- */
    const palette = $('#command-palette');
    const paletteInput = $('#palette-input');
    const paletteList = $('#palette-list');

    function openPalette() {
        if (window.PG && PG.openModal) PG.openModal('command-palette');
        if (paletteInput) {
            paletteInput.value = '';
            setTimeout(() => paletteInput.focus(), 40);
        }
    }

    if ($('#open-palette')) {
        $('#open-palette').addEventListener('click', openPalette);
    }

    document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            openPalette();
            log('command palette opened via Ctrl+K');
            return;
        }
        const capture = $('#capture-keys');
        if (capture && !capture.checked) return;
        const badge = $('#last-key');
        if (badge) {
            badge.textContent = 'last key: ' + (event.ctrlKey ? 'Ctrl+' : '') +
                (event.altKey ? 'Alt+' : '') +
                (event.shiftKey ? 'Shift+' : '') +
                (event.key === ' ' ? 'Space' : event.key);
        }
    });

    const keyInput = $('#key-input');
    if (keyInput) {
        keyInput.addEventListener('keydown', (event) => {
            const output = $('#key-output');
            if (event.key === 'Enter') {
                output.textContent = 'Submitted value: ' + keyInput.value;
                log('Enter submitted: ' + keyInput.value);
                toast('Submitted: ' + keyInput.value, 'ok');
            } else {
                output.textContent = 'keydown: ' + event.key + ' (code ' + event.code + ')';
            }
        });
    }

    if (paletteInput && paletteList) {
        paletteInput.addEventListener('input', () => {
            const query = paletteInput.value.toLowerCase();
            $$('li', paletteList).forEach((item) => {
                item.hidden = !item.textContent.toLowerCase().includes(query);
            });
        });
        $$('[data-palette-command]', paletteList).forEach((item) => {
            item.addEventListener('click', () => {
                log('palette command: ' + item.getAttribute('data-palette-command'));
                toast('Command: ' + item.getAttribute('data-palette-command'), 'ok');
                if (window.PG && PG.closeModal) PG.closeModal('command-palette');
            });
        });
    }

    ['focus-a', 'focus-b', 'focus-c'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('focus', () => {
                const logLine = $('#focus-log');
                if (logLine) logLine.textContent = 'Focus: ' + (el.tagName === 'BUTTON' ? el.textContent.trim() : (el.labels && el.labels[0] ? el.labels[0].textContent.trim() : id));
                log('focus: ' + id);
            });
            el.addEventListener('blur', () => log('blur: ' + id));
        }
    });

    /* ----------------------------------------------------------------- scroll --- */
    const scrollBox = $('#scroll-box');
    if (scrollBox) {
        const state = $('#scroll-state');
        const output = $('#scroll-output');
        const paint = () => {
            const top = scrollBox.scrollTop;
            const max = scrollBox.scrollHeight - scrollBox.clientHeight;
            if (state) state.textContent = top <= 1 ? 'top' : top >= max - 1 ? 'bottom' : 'middle';
            if (output) output.textContent = 'scrollTop: ' + Math.round(top) + ' / ' + Math.round(max);
        };
        scrollBox.addEventListener('scroll', () => {
            paint();
            if (scrollBox.scrollTop >= scrollBox.scrollHeight - scrollBox.clientHeight - 1) {
                log('scroll reached bottom');
            }
        });
        $('#scroll-bottom').addEventListener('click', () => {
            scrollBox.scrollTo({ top: scrollBox.scrollHeight, behavior: 'smooth' });
            log('scroll to bottom');
        });
        $('#scroll-top').addEventListener('click', () => {
            scrollBox.scrollTo({ top: 0, behavior: 'smooth' });
            log('scroll to top');
        });
        $('[data-testid="scroll-row-15-button"]').addEventListener('click', () => {
            const row = $('[data-testid="scroll-row-15"]');
            if (row) {
                // Scroll the inner container itself; scrollIntoView() can move the page
                // without scrolling the overflow box reliably.
                const boxRect = scrollBox.getBoundingClientRect();
                const rowRect = row.getBoundingClientRect();
                const top = scrollBox.scrollTop + (rowRect.top - boxRect.top)
                    - (scrollBox.clientHeight - rowRect.height) / 2;
                scrollBox.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            }
            log('scroll to row 15');
        });
        scrollBox.addEventListener('click', (event) => {
            const open = event.target.closest('[data-testid^="scroll-open-"]');
            if (open) {
                toast('Opened ' + open.getAttribute('data-testid'), 'info');
                log('scroll row open: ' + open.getAttribute('data-testid'));
            }
        });
        paint();
    }
})();
