/* ==========================================================================
   Reusable interactive widgets, wired through data-* attributes.
   Loaded after app.js on pages that need them.
   ========================================================================== */
(function () {
    'use strict';

    const PG = window.PG || {};
    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (PG.log ? PG.log(message) : console.debug(message));

    /* ------------------------------------------------------------- range --- */
    $$('[data-range-output]').forEach((input) => {
        const out = document.querySelector(input.getAttribute('data-range-output'));
        const sync = () => {
            if (out) out.textContent = input.value;
        };
        input.addEventListener('input', sync);
        sync();
    });

    /* ------------------------------------------------------------ rating --- */
    $$('[data-rating]').forEach((root) => {
        const buttons = $$('button', root);
        const out = $('[data-rating-value]', root);
        let value = Number(root.dataset.value || 0);

        const paint = (v) => buttons.forEach((btn, i) => btn.classList.toggle('is-on', i < v));
        buttons.forEach((btn, i) => {
            btn.addEventListener('mouseenter', () => paint(i + 1));
            btn.addEventListener('focus', () => paint(i + 1));
            btn.addEventListener('click', () => {
                value = i + 1;
                paint(value);
                if (out) out.textContent = value + '.0';
                log('rating selected: ' + value);
                root.dispatchEvent(new CustomEvent('pg:rating', { detail: { value: value }, bubbles: true }));
            });
            btn.setAttribute('aria-pressed', 'false');
        });
        root.addEventListener('mouseleave', () => paint(value));
        paint(value);
    });

    /* ----------------------------------------------------------- stepper --- */
    $$('[data-stepper]').forEach((root) => {
        const input = $('input', root);
        $$('button', root).forEach((btn) => {
            btn.addEventListener('click', () => {
                const step = Number(btn.dataset.step || 1);
                const min = input.min !== '' ? Number(input.min) : -Infinity;
                const max = input.max !== '' ? Number(input.max) : Infinity;
                const next = Math.min(max, Math.max(min, Number(input.value || 0) + step));
                input.value = String(next);
                input.dispatchEvent(new Event('input', { bubbles: true }));
                log('stepper value: ' + next);
            });
        });
    });

    /* ---------------------------------------------------------- calendar --- */
    $$('[data-calendar]').forEach((root) => {
        const grid = $('[data-cal-grid]', root);
        const title = $('[data-cal-title]', root);
        const selectedLabel = $('[data-cal-selected]', root);
        const today = new Date();
        let year = today.getFullYear();
        let month = today.getMonth();

        const render = () => {
            const first = new Date(year, month, 1);
            const start = new Date(year, month, 1 - first.getDay());
            title.textContent = first.toLocaleString('en', { month: 'long', year: 'numeric' });
            grid.innerHTML = '';
            ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach((d) => {
                const el = document.createElement('span');
                el.className = 'dow';
                el.textContent = d;
                grid.appendChild(el);
            });
            for (let i = 0; i < 42; i++) {
                const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = String(date.getDate());
                btn.dataset.date = date.toISOString().slice(0, 10);
                if (date.getMonth() !== month) btn.classList.add('is-muted');
                if (date.toDateString() === today.toDateString()) btn.classList.add('is-today');
                btn.addEventListener('click', () => {
                    $$('button', grid).forEach((b) => b.classList.remove('is-selected'));
                    btn.classList.add('is-selected');
                    if (selectedLabel) selectedLabel.textContent = 'Selected: ' + btn.dataset.date;
                    log('calendar date: ' + btn.dataset.date);
                    root.dispatchEvent(new CustomEvent('pg:date', { detail: { date: btn.dataset.date }, bubbles: true }));
                });
                grid.appendChild(btn);
            }
        };

        $('[data-cal-prev]', root).addEventListener('click', () => {
            month -= 1;
            if (month < 0) { month = 11; year -= 1; }
            render();
        });
        $('[data-cal-next]', root).addEventListener('click', () => {
            month += 1;
            if (month > 11) { month = 0; year += 1; }
            render();
        });
        render();
    });

    /* ------------------------------------------------------ sortable table --- */
    $$('[data-sort-table]').forEach((table) => {
        const tbody = table.tBodies[0];
        if (!tbody) return;
        $$('th button[data-sort]', table).forEach((btn) => {
            btn.addEventListener('click', () => {
                const th = btn.closest('th');
                const headers = $$('th', th.parentElement);
                const index = headers.indexOf(th);
                const direction = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
                headers.forEach((h) => h.setAttribute('aria-sort', 'none'));
                th.setAttribute('aria-sort', direction);

                const rows = Array.from(tbody.rows).filter((row) => row.dataset.static !== 'true');
                rows.sort((a, b) => {
                    const av = a.cells[index].dataset.sortValue ?? a.cells[index].textContent.trim();
                    const bv = b.cells[index].dataset.sortValue ?? b.cells[index].textContent.trim();
                    const an = Number(av);
                    const bn = Number(bv);
                    const cmp = !Number.isNaN(an) && !Number.isNaN(bn)
                        ? an - bn
                        : String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' });
                    return direction === 'ascending' ? cmp : -cmp;
                });
                rows.forEach((row) => tbody.appendChild(row));
                log('table sorted by "' + btn.textContent.trim() + '" ' + direction);
            });
        });
    });

    /* ---------------------------------------------------------- combobox --- */
    function initCombobox(root) {
        const input = $('[data-combobox-input]', root);
        const list = $('[data-combobox-list]', root);
        const hidden = $('[data-combobox-value]', root);
        if (!input || !list) return;
        const staticOptions = (root.getAttribute('data-options') || '').split('|').filter(Boolean);
        const remoteUrl = root.getAttribute('data-url');
        const queryParam = root.getAttribute('data-query-param') || 'q';
        let activeIndex = -1;
        let results = [];
        let debounce;

        function open() {
            list.hidden = false;
            input.setAttribute('aria-expanded', 'true');
        }

        function close() {
            list.hidden = true;
            input.setAttribute('aria-expanded', 'false');
            activeIndex = -1;
        }

        function render(values) {
            results = values;
            list.innerHTML = '';
            if (!values.length) {
                const empty = document.createElement('li');
                empty.className = 'empty';
                empty.textContent = 'No matches';
                list.appendChild(empty);
                open();
                return;
            }
            values.forEach((value, index) => {
                const li = document.createElement('li');
                li.setAttribute('role', 'option');
                li.setAttribute('data-testid', 'combo-option');
                li.dataset.value = typeof value === 'string' ? value : value.value;
                li.textContent = typeof value === 'string' ? value : (value.label || value.value);
                li.addEventListener('mousedown', (event) => {
                    event.preventDefault();
                    choose(index);
                });
                list.appendChild(li);
            });
            open();
        }

        function paintActive() {
            $$('li[role=option]', list).forEach((li, i) => li.classList.toggle('is-active', i === activeIndex));
        }

        function choose(index) {
            const value = results[index];
            if (value === undefined) return;
            const label = typeof value === 'string' ? value : (value.label || value.value);
            input.value = label;
            if (hidden) hidden.value = typeof value === 'string' ? value : value.value;
            close();
            log('combobox selected: ' + label);
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }

        async function search(query) {
            if (remoteUrl) {
                try {
                    const url = remoteUrl + '?' + encodeURIComponent(queryParam) + '=' + encodeURIComponent(query);
                    const response = await fetch(url, { headers: { Accept: 'application/json' } });
                    render(await response.json());
                } catch (error) {
                    render([]);
                }
            } else {
                render(staticOptions.filter((o) => o.toLowerCase().includes(query.toLowerCase())));
            }
        }

        input.addEventListener('focus', () => search(input.value));
        input.addEventListener('input', () => {
            clearTimeout(debounce);
            debounce = setTimeout(() => search(input.value), remoteUrl ? 200 : 0);
        });
        input.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                if (list.hidden) { search(input.value); return; }
                activeIndex = Math.min(activeIndex + 1, results.length - 1);
                paintActive();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                activeIndex = Math.max(activeIndex - 1, 0);
                paintActive();
            } else if (event.key === 'Enter') {
                if (!list.hidden && activeIndex >= 0) {
                    event.preventDefault();
                    choose(activeIndex);
                }
            } else if (event.key === 'Escape') {
                close();
            }
        });
        document.addEventListener('click', (event) => {
            if (!root.contains(event.target)) close();
        });
    }
    $$('[data-combobox]').forEach(initCombobox);

    /* ---------------------------------------------------------- tag input --- */
    $$('[data-tags]').forEach((root) => {
        const input = $('[data-tags-input]', root);
        if (!input) return;
        const hidden = $('[data-tags-value]', root);

        function sync() {
            if (!hidden) return;
            hidden.value = $$('.chip', root).map((chip) => chip.dataset.value || chip.textContent.trim().replace('×', '').trim()).join(',');
        }

        function addTag(text) {
            const value = text.trim().replace(/,$/, '');
            if (!value) return;
            if ($$('.chip', root).some((chip) => chip.dataset.value === value)) {
                input.value = '';
                return;
            }
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.dataset.value = value;
            chip.setAttribute('data-testid', 'tag');
            chip.appendChild(document.createTextNode(value));
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.setAttribute('aria-label', 'Remove ' + value);
            remove.textContent = '×';
            remove.addEventListener('click', () => {
                chip.remove();
                sync();
                log('tag removed: ' + value);
            });
            chip.appendChild(remove);
            root.insertBefore(chip, input);
            input.value = '';
            sync();
            log('tag added: ' + value);
        }

        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault();
                addTag(input.value);
            } else if (event.key === 'Backspace' && !input.value) {
                const chips = $$('.chip', root);
                if (chips.length) {
                    const last = chips[chips.length - 1];
                    log('tag removed: ' + last.dataset.value);
                    last.remove();
                    sync();
                }
            }
        });
    });

    /* ------------------------------------------------------ transfer list --- */
    $$('[data-transfer]').forEach((root) => {
        const source = $('[data-transfer-source]', root);
        const target = $('[data-transfer-target]', root);
        const add = $('[data-transfer-add]', root);
        const remove = $('[data-transfer-remove]', root);

        add.addEventListener('click', () => {
            Array.from(source.selectedOptions).forEach((option) => target.appendChild(option));
            log('moved ' + source.selectedOptions.length + ' option(s) to target');
        });
        remove.addEventListener('click', () => {
            Array.from(target.selectedOptions).forEach((option) => source.appendChild(option));
            log('moved ' + target.selectedOptions.length + ' option(s) back');
        });
    });

    /* ----------------------------------------------------------- dropzone --- */
    $$('[data-dropzone]').forEach((zone) => {
        const input = $('[data-dropzone-input]', zone);
        const list = document.querySelector(zone.getAttribute('data-dropzone-list') || '') ||
            $('[data-dropzone-list]', zone.parentElement);

        function report(files) {
            if (list) {
                list.innerHTML = '';
                Array.from(files).forEach((file) => {
                    const li = document.createElement('li');
                    li.setAttribute('data-testid', 'dropped-file');
                    li.innerHTML = '<span></span><span class="mono tiny muted"></span>';
                    li.children[0].textContent = '📄 ' + file.name;
                    li.children[1].textContent = Math.ceil(file.size / 1024) + ' KB';
                    list.appendChild(li);
                });
            }
            log('dropzone received: ' + Array.from(files).map((f) => f.name).join(', '));
        }

        zone.addEventListener('click', () => input && input.click());
        zone.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                if (input) input.click();
            }
        });
        ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (event) => {
            event.preventDefault();
            zone.classList.add('is-over');
        }));
        ['dragleave', 'drop'].forEach((type) => zone.addEventListener(type, () => zone.classList.remove('is-over')));
        zone.addEventListener('drop', (event) => {
            event.preventDefault();
            const files = event.dataTransfer.files;
            if (files && files.length) report(files);
        });
        if (input) {
            input.addEventListener('change', () => report(input.files));
        }
    });

    /* ----------------------------------------------------------- sortable --- */
    $$('[data-sortable]').forEach((list) => {
        let dragged = null;
        $$('li', list).forEach((item) => {
            item.draggable = true;
            item.addEventListener('dragstart', (event) => {
                dragged = item;
                item.classList.add('is-dragging');
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', item.dataset.id || item.textContent.trim());
            });
            item.addEventListener('dragend', () => {
                item.classList.remove('is-dragging');
                $$('li', list).forEach((li) => li.classList.remove('is-over'));
                dragged = null;
                log('sortable order: ' + $$('li', list).map((li) => li.dataset.id || li.textContent.trim()).join(' → '));
            });
            item.addEventListener('dragover', (event) => {
                event.preventDefault();
                if (!dragged || dragged === item) return;
                item.classList.add('is-over');
                const rect = item.getBoundingClientRect();
                const after = event.clientY > rect.top + rect.height / 2;
                list.insertBefore(dragged, after ? item.nextSibling : item);
            });
            item.addEventListener('dragleave', () => item.classList.remove('is-over'));
        });
    });

    /* --------------------------------------------------- simple drag/drop --- */
    let draggedItem = null;
    $$('[data-drag-item]').forEach((item) => {
        item.draggable = true;
        item.addEventListener('dragstart', (event) => {
            draggedItem = item;
            event.dataTransfer.setData('text/plain', item.dataset.id || item.textContent.trim());
        });
        item.addEventListener('dragend', () => { draggedItem = null; });
    });
    $$('[data-drop-target]').forEach((target) => {
        ['dragenter', 'dragover'].forEach((type) => target.addEventListener(type, (event) => {
            event.preventDefault();
            target.classList.add('is-over');
        }));
        ['dragleave', 'drop'].forEach((type) => target.addEventListener(type, () => target.classList.remove('is-over')));
        target.addEventListener('drop', (event) => {
            event.preventDefault();
            const label = event.dataTransfer.getData('text/plain') ||
                (draggedItem && (draggedItem.dataset.id || draggedItem.textContent.trim()));
            const bag = $('[data-drop-result]', target);
            if (bag) {
                const chip = document.createElement('span');
                chip.className = 'chip';
                chip.setAttribute('data-testid', 'dropped-item');
                chip.textContent = label;
                bag.appendChild(chip);
            }
            log('dropped: ' + label);
        });
    });

    /* ------------------------------------------------ indeterminate check --- */
    $$('[data-indeterminate]').forEach((box) => {
        box.indeterminate = true;
    });
})();
