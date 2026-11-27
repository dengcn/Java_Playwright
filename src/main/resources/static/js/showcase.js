/* Showcase-page-only behaviour. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    /* --------------------------------------------------------- toggle button --- */
    const bold = $('#toggle-bold');
    if (bold) {
        bold.addEventListener('click', () => {
            const on = bold.getAttribute('aria-pressed') !== 'true';
            bold.setAttribute('aria-pressed', String(on));
            bold.innerHTML = '<b>B</b> Bold (' + (on ? 'on' : 'off') + ')';
            log('toggle bold: ' + on);
        });
    }

    const roleButton = $('#role-button');
    if (roleButton) {
        const activate = () => toast('role="button" activated', 'ok');
        roleButton.addEventListener('click', activate);
        roleButton.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                activate();
            }
        });
    }

    /* ------------------------------------------------------------- file names --- */
    const singleFile = $('#single-file');
    const singleName = $('#single-file-name');
    if (singleFile) {
        singleFile.addEventListener('change', () => {
            const names = Array.from(singleFile.files).map((file) => file.name);
            if (singleName) singleName.textContent = names.length ? names.join(', ') : 'No file selected';
            log('single file: ' + (names.join(', ') || '(cleared)'));
        });
    }

    const multiFile = $('#multi-file');
    if (multiFile) {
        multiFile.addEventListener('change', () => {
            log('multiple files: ' + Array.from(multiFile.files).map((f) => f.name).join(', '));
        });
    }

    /* -------------------------------------------------------- dependent selects --- */
    const countrySelect = $('#country-select');
    const citySelect = $('#city-select');
    if (countrySelect && citySelect) {
        const cities = {
            ca: ['Toronto', 'Vancouver', 'Montreal'],
            us: ['New York', 'San Francisco', 'Austin'],
            de: ['Berlin', 'Munich', 'Hamburg']
        };
        countrySelect.addEventListener('change', () => {
            citySelect.innerHTML = '';
            (cities[countrySelect.value] || []).forEach((city) => {
                const option = document.createElement('option');
                option.value = city;
                option.textContent = city;
                citySelect.appendChild(option);
            });
            log('country changed: ' + countrySelect.value);
        });
    }

    /* ----------------------------------------------------------- custom listbox --- */
    const listbox = $('[data-testid="custom-listbox"]');
    if (listbox) {
        const label = $('#listbox-label');
        const valueInput = $('#listbox-value');
        const state = $('#listbox-state');
        $$('[role="option"]', listbox).forEach((option) => {
            const select = () => {
                $$('[role="option"]', listbox).forEach((o) => o.setAttribute('aria-selected', 'false'));
                option.setAttribute('aria-selected', 'true');
                label.textContent = option.textContent.trim();
                valueInput.value = option.dataset.value;
                if (state) state.textContent = 'Selected: ' + option.dataset.value;
                listbox.classList.remove('is-open');
                $('[data-menu-trigger]', listbox).setAttribute('aria-expanded', 'false');
                log('listbox selected: ' + option.dataset.value);
            };
            option.addEventListener('click', select);
            option.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    select();
                }
            });
        });
    }

    /* --------------------------------------------------------------- checkboxes --- */
    const selectAll = $('#select-all-plans');
    if (selectAll) {
        const boxes = $$('input[name="plan"]');
        const sync = () => {
            const enabled = boxes.filter((box) => !box.disabled);
            const checked = enabled.filter((box) => box.checked).length;
            selectAll.checked = checked === enabled.length;
            selectAll.indeterminate = checked > 0 && checked < enabled.length;
        };
        boxes.forEach((box) => box.addEventListener('change', () => {
            sync();
            log('plan ' + box.value + ': ' + box.checked);
        }));
        selectAll.addEventListener('change', () => {
            boxes.forEach((box) => {
                if (!box.disabled) box.checked = selectAll.checked;
            });
            sync();
            log('select all plans: ' + selectAll.checked);
        });
        sync();
    }

    $$('input[name="billing"]').forEach((radio) => {
        radio.addEventListener('change', () => {
            const state = $('#billing-state');
            if (state) state.textContent = 'Selected: ' + radio.value;
            log('billing: ' + radio.value);
        });
    });

    /* --------------------------------------------------------------- table demo --- */
    const table = $('[data-testid="table-sortable"]');
    if (table) {
        const rowChecks = $$('.row-check', table);
        const all = $('#select-all-rows');
        const counter = $('#selected-count');
        const count = () => rowChecks.filter((box) => box.checked).length;
        const paint = () => {
            const checked = count();
            if (counter) counter.textContent = checked + ' selected';
            if (all) {
                all.checked = checked === rowChecks.length;
                all.indeterminate = checked > 0 && checked < rowChecks.length;
            }
            rowChecks.forEach((box) => {
                const row = box.closest('tr');
                if (row) row.classList.toggle('is-selected', box.checked);
            });
        };
        rowChecks.forEach((box) => box.addEventListener('change', () => {
            paint();
            log('row selection: ' + count());
        }));
        if (all) {
            all.addEventListener('change', () => {
                rowChecks.forEach((box) => { box.checked = all.checked; });
                paint();
                log('select all rows: ' + all.checked);
            });
        }
        paint();
    }

    $$('[data-expand]').forEach((button) => {
        button.addEventListener('click', () => {
            const row = document.getElementById(button.getAttribute('data-expand'));
            if (!row) return;
            const open = row.hidden;
            row.hidden = !open;
            button.setAttribute('aria-expanded', String(open));
            button.textContent = open ? '▾' : '▸';
            log('detail row ' + button.getAttribute('data-expand') + ': ' + (open ? 'expanded' : 'collapsed'));
        });
    });

    /* ----------------------------------------------------------- progress demo --- */
    const animateProgress = $('#animate-progress');
    if (animateProgress) {
        animateProgress.addEventListener('click', () => {
            const bar = $('.progress span', animateProgress.closest('.demo'));
            $$('.progress span', animateProgress.closest('.demo')).forEach((span) => { span.style.width = '100%'; });
            toast('Progress animated to 100%', 'ok');
            log('progress animated');
        });
    }

    /* ----------------------------------------------------------------- collapse --- */
    const collapseToggle = $('#collapse-toggle');
    if (collapseToggle) {
        collapseToggle.addEventListener('click', () => {
            const body = document.getElementById('collapse-body');
            const open = body.hidden;
            body.hidden = !open;
            collapseToggle.setAttribute('aria-expanded', String(open));
            collapseToggle.textContent = open ? 'Hide advanced options' : 'Show advanced options';
            log('collapse: ' + (open ? 'expanded' : 'collapsed'));
        });
    }

    /* --------------------------------------------------------------- validation --- */
    const form = $('#validation-form');
    if (form) {
        const fields = {
            username: $('#username'),
            newPassword: $('#new-password'),
            confirm: $('#confirm-password'),
            email: $('#validation-email'),
            terms: $('#terms')
        };
        const success = $('#validation-success');
        const strength = $('#password-strength');

        const showError = (key, show) => {
            const error = $('[data-error-for="' + key + '"]');
            if (error) error.hidden = !show;
            const input = fields[key];
            if (input && input.type !== 'checkbox') input.classList.toggle('is-invalid', show);
        };

        const validate = () => {
            const errors = {};
            const name = fields.username.value.trim();
            errors.username = name.length < 3 || name.toLowerCase() === 'admin';
            errors.newPassword = fields.newPassword.value.length < 8;
            errors.confirm = fields.confirm.value !== fields.newPassword.value || fields.confirm.value.length === 0;
            errors.email = fields.email.value.length > 0 && !fields.email.checkValidity();
            errors.terms = !fields.terms.checked;
            Object.keys(errors).forEach((key) => showError(key, errors[key]));
            return Object.values(errors).every((bad) => !bad);
        };

        fields.newPassword.addEventListener('input', () => {
            const length = fields.newPassword.value.length;
            if (strength) {
                strength.style.width = Math.min(100, length * 10) + '%';
                strength.parentElement.classList.toggle('progress-ok', length >= 8);
            }
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!validate()) {
                if (success) success.hidden = true;
                const firstInvalid = $('.is-invalid', form);
                if (firstInvalid) firstInvalid.focus();
                toast('Validation failed — check the error messages', 'danger');
                log('custom validation failed');
                return;
            }
            if (success) success.hidden = false;
            toast('Account created', 'ok');
            log('custom validation passed');
        });

        form.addEventListener('reset', () => {
            setTimeout(() => {
                ['username', 'newPassword', 'confirm', 'email', 'terms'].forEach((key) => showError(key, false));
                if (success) success.hidden = true;
                if (strength) {
                    strength.style.width = '0%';
                    strength.parentElement.classList.remove('progress-ok');
                }
                log('validation form reset');
            }, 0);
        });
    }

    const nativeForm = $('#native-validation-form');
    if (nativeForm) {
        nativeForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const result = $('#native-result');
            const invalid = $$('input', nativeForm).filter((input) => !input.checkValidity());
            $$('input', nativeForm).forEach((input) => input.classList.toggle('is-invalid', !input.checkValidity()));
            if (invalid.length) {
                if (result) result.textContent = 'Invalid: ' + invalid.map((input) => input.id + ' (' + input.validationMessage + ')').join(' · ');
                toast('Native constraint validation blocked the submit', 'warn');
                log('native validation failed: ' + invalid.map((input) => input.id).join(', '));
            } else {
                if (result) result.textContent = 'All native constraints passed.';
                toast('Native constraints passed', 'ok');
                log('native validation passed');
            }
        });
    }

    /* --------------------------------------------------------------- pagination --- */
    const pagination = $('[data-testid="pagination"]');
    if (pagination) {
        const buttons = $$('[data-page]', pagination);
        const status = $('#pagination-status');
        let page = 1;
        const render = () => {
            buttons.forEach((button) => {
                const value = button.dataset.page;
                button.setAttribute('aria-current', value === String(page) ? 'page' : 'false');
                if (value === 'prev') button.disabled = page === 1;
                if (value === 'next') button.disabled = page === 8;
            });
            if (status) status.textContent = 'Showing page ' + page + ' of 8';
        };
        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const value = button.dataset.page;
                if (value === 'prev') page = Math.max(1, page - 1);
                else if (value === 'next') page = Math.min(8, page + 1);
                else page = Number(value);
                render();
                log('pagination page: ' + page);
            });
        });
        render();
    }

    /* -------------------------------------------------------------------- steps --- */
    const steps = $$('.step', $('[data-testid="steps"]'));
    if (steps.length) {
        let current = 2;
        const paint = () => {
            steps.forEach((step, i) => {
                step.classList.toggle('is-active', i === current);
                step.classList.toggle('is-done', i < current);
            });
        };
        $('#step-next').addEventListener('click', () => {
            current = Math.min(steps.length - 1, current + 1);
            paint();
            log('checkout step: ' + (current + 1));
            if (current === steps.length - 1) toast('Last step reached', 'ok');
        });
        $('#step-back').addEventListener('click', () => {
            current = Math.max(0, current - 1);
            paint();
            log('checkout step: ' + (current + 1));
        });
        paint();
    }

    /* ------------------------------------------------------------ dynamic demo --- */
    const delayed = $('#load-delayed');
    if (delayed) {
        delayed.addEventListener('click', () => {
            const spinner = $('#load-delayed-spinner');
            const result = $('#load-delayed-result');
            delayed.disabled = true;
            if (spinner) spinner.hidden = false;
            if (result) result.hidden = true;
            setTimeout(() => {
                delayed.disabled = false;
                if (spinner) spinner.hidden = true;
                if (result) {
                    result.hidden = false;
                    const stamp = $('[data-loaded-at]', result);
                    if (stamp) stamp.textContent = new Date().toLocaleTimeString();
                }
                log('delayed result loaded');
                toast('Async content loaded', 'ok');
            }, 1200);
        });
    }

    let dynamicCount = 1;
    const dynamicList = $('#dynamic-list');
    if (dynamicList) {
        $('#add-item').addEventListener('click', () => {
            dynamicCount += 1;
            const li = document.createElement('li');
            li.setAttribute('data-testid', 'dynamic-item');
            li.dataset.id = 'item-' + dynamicCount;
            li.innerHTML = '<span></span><span class="badge badge-ok">stable</span>';
            li.firstChild.textContent = 'Item ' + dynamicCount;
            dynamicList.appendChild(li);
            log('node added: Item ' + dynamicCount);
        });
        $('#remove-item').addEventListener('click', () => {
            if (dynamicList.children.length > 1) {
                const last = dynamicList.lastElementChild;
                log('node removed: ' + last.firstChild.textContent);
                last.remove();
            }
        });
        $('#add-ephemeral').addEventListener('click', () => {
            const li = document.createElement('li');
            li.setAttribute('data-testid', 'ephemeral-item');
            li.innerHTML = '<span>Self-destructing node</span><span class="badge badge-warn">3s</span>';
            dynamicList.appendChild(li);
            log('ephemeral node added');
            setTimeout(() => {
                li.remove();
                log('ephemeral node removed after 3s');
            }, 3000);
        });
    }

    const swapSkeleton = $('#swap-skeleton');
    if (swapSkeleton) {
        swapSkeleton.addEventListener('click', () => {
            $('#skeleton-demo').hidden = true;
            $('#skeleton-real').hidden = false;
            log('skeleton resolved');
        });
    }

    let pollTimer = null;
    let pollCount = 0;
    const pollStatus = $('#poll-status');
    const pollOutput = $('#poll-output');
    const startPolling = $('#poll-start');
    if (startPolling) {
        startPolling.addEventListener('click', () => {
            if (pollTimer) return;
            pollStatus.textContent = 'polling';
            pollStatus.className = 'badge badge-sky';
            log('polling started');
            const tick = async () => {
                try {
                    const response = await fetch('/api/status/next', { method: 'POST' });
                    const data = await response.json();
                    pollCount += 1;
                    pollStatus.textContent = data.state;
                    pollStatus.className = 'badge ' + (data.state === 'ready' ? 'badge-ok' : 'badge-warn');
                    pollOutput.textContent = 'Poll #' + pollCount + ' → ' + JSON.stringify(data);
                    log('poll #' + pollCount + ': ' + data.state);
                } catch (error) {
                    pollOutput.textContent = 'Poll failed: ' + error.message;
                }
            };
            tick();
            pollTimer = setInterval(tick, 1000);
        });
        $('#poll-stop').addEventListener('click', () => {
            clearInterval(pollTimer);
            pollTimer = null;
            pollStatus.textContent = 'idle';
            pollStatus.className = 'badge';
            log('polling stopped');
        });
    }

    const spawnVanishing = $('#spawn-vanishing');
    if (spawnVanishing) {
        spawnVanishing.addEventListener('click', () => {
            const area = $('#vanishing-area');
            const node = document.createElement('div');
            node.className = 'alert alert-warning';
            node.setAttribute('data-testid', 'vanishing-node');
            node.innerHTML = '<span class="alert-icon">⏳</span><div class="alert-body">I will disappear in 3 seconds…</div>';
            area.appendChild(node);
            log('vanishing node added');
            setTimeout(() => {
                node.remove();
                log('vanishing node removed');
            }, 3000);
        });
    }

    /* --------------------------------------------------------------- shadow DOM --- */
    const shadowHost = $('#shadow-host');
    if (shadowHost && shadowHost.attachShadow) {
        const root = shadowHost.attachShadow({ mode: 'open' });
        root.innerHTML = [
            '<style>',
            ':host { display:block; padding:16px; border:1px dashed #c7d2fe; border-radius:12px; background:#eef2ff; font-family:Segoe UI, system-ui, sans-serif; }',
            '.card { display:grid; gap:10px; }',
            'h4 { margin:0; font-size:14px; color:#3730a3; }',
            'button { padding:8px 12px; border:0; border-radius:8px; background:#4f46e5; color:#fff; font-weight:700; cursor:pointer; width:max-content; }',
            'input { padding:8px 10px; border:1px solid #c7d2fe; border-radius:8px; font:inherit; }',
            'output { font-family:Consolas, monospace; font-size:12px; color:#3730a3; }',
            '.nested { margin-top:6px; padding:10px; border:1px dashed #a5b4fc; border-radius:8px; }',
            '</style>',
            '<div class="card">',
            '  <h4>Inside the open shadow root</h4>',
            '  <slot name="label"></slot>',
            '  <button type="button" data-testid="shadow-button">Shadow button</button>',
            '  <input data-testid="shadow-input" placeholder="Shadow input">',
            '  <output data-testid="shadow-output">0 clicks</output>',
            '  <div class="nested" id="nested-host"></div>',
            '</div>'
        ].join('');
        let shadowClicks = 0;
        const shadowButton = root.querySelector('[data-testid="shadow-button"]');
        const shadowOutput = root.querySelector('[data-testid="shadow-output"]');
        shadowButton.addEventListener('click', () => {
            shadowClicks += 1;
            shadowOutput.textContent = shadowClicks + (shadowClicks === 1 ? ' click' : ' clicks');
            log('shadow button clicked: ' + shadowClicks);
        });

        const nestedRoot = root.getElementById('nested-host').attachShadow({ mode: 'open' });
        nestedRoot.innerHTML = [
            '<style>button { padding:6px 10px; border:1px solid #4f46e5; background:#fff; color:#3730a3; border-radius:7px; font-weight:700; cursor:pointer; }</style>',
            '<div>Nested shadow root',
            '  <button type="button" data-testid="nested-shadow-button">Nested action</button>',
            '</div>'
        ].join('');
        nestedRoot.querySelector('button').addEventListener('click', () => {
            toast('Nested shadow action fired', 'ok');
            log('nested shadow button clicked');
        });
    } else if (shadowHost) {
        shadowHost.textContent = 'Shadow DOM is not supported by this browser.';
    }

    /* ------------------------------------------------------------------ canvas --- */
    const canvas = $('#demo-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let drawing = false;

        const clear = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            log('canvas cleared');
        };

        const drawSample = () => {
            clear();
            ctx.fillStyle = '#eef2ff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#4f46e5';
            [40, 75, 55, 95, 120].forEach((height, i) => {
                ctx.fillRect(30 + i * 62, 140 - height, 38, height);
            });
            ctx.fillStyle = '#0f172a';
            ctx.font = '12px Segoe UI';
            ctx.fillText('canvas rendering', 118, 150);
            log('canvas sample drawn');
        };

        const point = (event) => {
            const rect = canvas.getBoundingClientRect();
            return {
                x: (event.clientX - rect.left) * (canvas.width / rect.width),
                y: (event.clientY - rect.top) * (canvas.height / rect.height)
            };
        };

        canvas.addEventListener('pointerdown', (event) => {
            drawing = true;
            const p = point(event);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
        });
        canvas.addEventListener('pointermove', (event) => {
            if (!drawing) return;
            const p = point(event);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
        canvas.addEventListener('pointerup', () => { drawing = false; });
        canvas.addEventListener('pointerleave', () => { drawing = false; });

        $('#canvas-draw').addEventListener('click', drawSample);
        $('#canvas-clear').addEventListener('click', clear);
    }

    /* ------------------------------------------------------------ native dialog --- */
    const nativeDialog = $('#native-dialog');
    const openNative = $('#open-native-dialog');
    if (nativeDialog && openNative) {
        openNative.addEventListener('click', () => {
            nativeDialog.showModal();
            log('native dialog opened');
        });
        nativeDialog.addEventListener('close', () => log('native dialog closed: ' + nativeDialog.returnValue));
        nativeDialog.addEventListener('click', (event) => {
            if (event.target === nativeDialog) nativeDialog.close('backdrop');
        });
    }

    /* ----------------------------------------------------------- template clone --- */
    const template = $('#row-template');
    if (template) {
        let clones = 0;
        $('#clone-template').addEventListener('click', () => {
            clones += 1;
            const node = template.content.cloneNode(true);
            const name = $('.tpl-name', node);
            if (name) name.textContent = 'Template row ' + clones;
            $('#template-target').appendChild(node);
            log('template row cloned: ' + clones);
        });
    }

    /* ------------------------------------------------------------ live region --- */
    const liveUpdate = $('#live-update');
    if (liveUpdate) {
        let announcements = 0;
        liveUpdate.addEventListener('click', () => {
            announcements += 1;
            const region = $('#live-region');
            region.textContent = 'Update #' + announcements + ' announced at ' + new Date().toLocaleTimeString();
            toast('Live region updated', 'ok');
            log('live region update #' + announcements);
        });
    }

    let miscValue = 0;
    const increment = $('#misc-increment');
    if (increment) {
        increment.addEventListener('click', () => {
            miscValue += 1;
            $('#misc-output').textContent = String(miscValue);
            $('#misc-progress').style.width = Math.min(100, 10 + miscValue * 9) + '%';
            log('misc counter: ' + miscValue);
        });
    }
})();
