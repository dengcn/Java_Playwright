/* Tables page: filtering, selection, editing, expandable rows, remote pagination. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    /* --------------------------------------------------------------- filter --- */
    const mainTable = $('[data-testid="main-table"]');
    if (mainTable) {
        const filter = $('#table-filter');
        const rows = $$('tbody tr[data-testid^="person-row"]', mainTable);
        const empty = $('#filter-empty');
        filter.addEventListener('input', () => {
            const query = filter.value.trim().toLowerCase();
            let visible = 0;
            rows.forEach((row) => {
                const haystack = (row.dataset.name + ' ' + row.dataset.role + ' ' + row.textContent).toLowerCase();
                const match = haystack.includes(query);
                row.hidden = !match;
                if (match) visible += 1;
            });
            empty.hidden = visible !== 0;
            log('table filtered: "' + query + '" → ' + visible + ' row(s)');
        });
    }

    /* ------------------------------------------------------------ selection --- */
    const allPeople = $('#all-people');
    if (allPeople) {
        const checks = $$('.person-check');
        const counter = $('#people-selected');
        const paint = () => {
            const selected = checks.filter((box) => box.checked);
            counter.textContent = selected.length + ' selected';
            allPeople.checked = selected.length === checks.length;
            allPeople.indeterminate = selected.length > 0 && selected.length < checks.length;
            checks.forEach((box) => {
                const row = box.closest('tr');
                if (row) row.classList.toggle('is-selected', box.checked);
            });
        };
        checks.forEach((box) => box.addEventListener('change', () => {
            paint();
            log('person selected: ' + box.getAttribute('data-testid') + ' → ' + box.checked);
        }));
        allPeople.addEventListener('change', () => {
            checks.forEach((box) => { box.checked = allPeople.checked; });
            paint();
            log('select all people: ' + allPeople.checked);
        });
        $('#bulk-archive').addEventListener('click', () => {
            const selected = checks.filter((box) => box.checked).length;
            if (!selected) {
                toast('Select at least one row first', 'warn');
                return;
            }
            toast('Archived ' + selected + ' row(s)', 'ok');
            log('bulk archive: ' + selected);
        });
        paint();
    }

    $$('[data-row-action]').forEach((button) => {
        button.addEventListener('click', () => {
            const row = button.closest('tr');
            toast('Editing ' + row.dataset.name, 'info');
            log('edit row: ' + row.dataset.name);
        });
    });

    /* ------------------------------------------------------------- editable --- */
    const editableBody = $('#editable-body');
    if (editableBody) {
        let newRows = 0;
        $$('[contenteditable]', editableBody).forEach((cell) => {
            cell.addEventListener('blur', () => {
                log('cell edited: ' + cell.textContent.trim());
            });
        });

        $('#add-table-row').addEventListener('click', () => {
            newRows += 1;
            const row = document.createElement('tr');
            row.setAttribute('data-testid', 'editable-row-new-' + newRows);
            row.innerHTML =
                '<td contenteditable="true">New task ' + newRows + '</td>' +
                '<td contenteditable="true">Unassigned</td>' +
                '<td contenteditable="true">todo</td>' +
                '<td><button class="btn btn-sm" type="button" data-remove-row>Remove</button></td>';
            editableBody.appendChild(row);
            log('editable row added: ' + newRows);
            const first = $('[contenteditable]', row);
            if (first) first.focus();
        });

        editableBody.addEventListener('click', (event) => {
            const remove = event.target.closest('[data-remove-row]');
            if (!remove) return;
            const row = remove.closest('tr');
            log('editable row removed: ' + row.rowIndex);
            row.remove();
        });

        $('#save-table').addEventListener('click', () => {
            const data = $$('tr', editableBody).map((row) => ({
                task: row.cells[0].textContent.trim(),
                owner: row.cells[1].textContent.trim(),
                status: row.cells[2].textContent.trim()
            }));
            toast('Saved ' + data.length + ' row(s)', 'ok');
            log('editable table saved: ' + JSON.stringify(data));
        });
    }

    /* ----------------------------------------------------------- expandable --- */
    $$('[data-expand-row]').forEach((button) => {
        button.addEventListener('click', () => {
            const detail = document.getElementById(button.getAttribute('data-expand-row'));
            if (!detail) return;
            const open = detail.hidden;
            detail.hidden = !open;
            button.setAttribute('aria-expanded', String(open));
            button.textContent = open ? '▾' : '▸';
            log('run detail ' + button.getAttribute('data-expand-row') + ': ' + (open ? 'open' : 'closed'));
        });
    });

    /* --------------------------------------------------------------- remote --- */
    const remoteBody = $('#remote-body');
    if (remoteBody) {
        let page = 0;
        let loading = false;
        const spinner = $('#remote-spinner');
        const info = $('#remote-info');
        const prev = $('#remote-prev');
        const next = $('#remote-next');
        const pageLabel = $('#remote-page');

        async function load(targetPage) {
            if (loading) return;
            loading = true;
            spinner.hidden = false;
            info.textContent = 'Loading page ' + (targetPage + 1) + '…';
            try {
                const response = await fetch('/api/items?page=' + targetPage + '&size=5', {
                    headers: { Accept: 'application/json' }
                });
                if (!response.ok) throw new Error('HTTP ' + response.status);
                const data = await response.json();
                page = data.page;
                remoteBody.innerHTML = '';
                data.items.forEach((item) => {
                    const tr = document.createElement('tr');
                    tr.setAttribute('data-testid', 'remote-row');
                    tr.dataset.id = item.id;
                    tr.innerHTML =
                        '<td class="mono tiny">' + item.id + '</td>' +
                        '<td><strong>' + item.name + '</strong></td>' +
                        '<td>' + item.owner + '</td>' +
                        '<td><span class="badge ' + (item.status === 'active' ? 'badge-ok' : item.status === 'paused' ? 'badge-warn' : '') + '">' + item.status + '</span></td>' +
                        '<td class="num">$' + item.amount.toLocaleString() + '</td>';
                    remoteBody.appendChild(tr);
                });
                pageLabel.textContent = String(page + 1);
                info.textContent = 'Page ' + (page + 1) + ' · ' + data.items.length + ' of ' + data.total + ' rows';
                prev.disabled = page === 0;
                next.disabled = !data.hasNext;
                log('remote page loaded: ' + (page + 1));
            } catch (error) {
                remoteBody.innerHTML = '<tr><td colspan="5" class="small" style="color:var(--danger);padding:16px">Failed to load: ' + error.message + '</td></tr>';
                info.textContent = 'Load failed';
                toast('Remote table failed to load', 'danger');
                log('remote table error: ' + error.message);
            } finally {
                loading = false;
                spinner.hidden = true;
            }
        }

        prev.addEventListener('click', () => { if (page > 0) load(page - 1); });
        next.addEventListener('click', () => load(page + 1));
        $('#remote-reload').addEventListener('click', () => load(0));
        load(0);
    }

    /* ---------------------------------------------------------------- empty --- */
    const toggleEmpty = $('#toggle-empty');
    if (toggleEmpty) {
        const body = $('#empty-table-body');
        const original = body.innerHTML;
        let empty = false;
        toggleEmpty.addEventListener('click', () => {
            empty = !empty;
            if (empty) {
                body.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:26px"><div style="font-size:28px">📭</div><strong class="small">No queued runs</strong><div class="tiny muted">Everything is clean.</div></td></tr>';
                toggleEmpty.textContent = 'Show data';
            } else {
                body.innerHTML = original;
                toggleEmpty.textContent = 'Show empty state';
            }
            log('empty state: ' + empty);
        });
    }
})();
