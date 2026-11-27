/* Dynamic page: delays, polling, SSE, infinite scroll, lazy images, shadow DOM, frames. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    /* ---------------------------------------------------------------- delayed --- */
    const slowButton = $('#load-slow');
    if (slowButton) {
        slowButton.addEventListener('click', async () => {
            const spinner = $('#slow-spinner');
            const result = $('#slow-result');
            const error = $('#slow-error');
            slowButton.disabled = true;
            spinner.hidden = false;
            result.hidden = true;
            error.hidden = true;
            try {
                const response = await fetch('/api/slow?ms=1500');
                if (!response.ok) throw new Error('HTTP ' + response.status);
                const data = await response.json();
                result.hidden = false;
                const stamp = $('[data-slow-time]', result);
                if (stamp) stamp.textContent = new Date().toLocaleTimeString();
                log('slow request completed: ' + JSON.stringify(data));
                toast('Delayed content arrived', 'ok');
            } catch (err) {
                error.hidden = false;
                log('slow request failed: ' + err.message);
            } finally {
                slowButton.disabled = false;
                spinner.hidden = true;
            }
        });
    }

    const countdown = $('#countdown');
    if ($('#start-countdown')) {
        $('#start-countdown').addEventListener('click', () => {
            let value = 5;
            countdown.textContent = String(value);
            $('#countdown-state').textContent = 'Counting down…';
            const timer = setInterval(() => {
                value -= 1;
                countdown.textContent = String(value);
                if (value === 0) {
                    clearInterval(timer);
                    $('#countdown-state').textContent = 'Liftoff! Countdown finished.';
                    toast('Countdown finished', 'ok');
                    log('countdown finished');
                } else {
                    log('countdown tick: ' + value);
                }
            }, 700);
        });
    }

    const transientArea = $('#transient-area');
    if ($('#spawn-transient')) {
        $('#spawn-transient').addEventListener('click', () => {
            transientArea.innerHTML = '';
            const node = document.createElement('div');
            node.className = 'alert alert-warning';
            node.setAttribute('data-testid', 'transient-node');
            node.innerHTML = '<span class="alert-icon">⏳</span><div class="alert-body">Removing in <strong data-remaining>4</strong>s…</div>';
            transientArea.appendChild(node);
            let remaining = 4;
            const timer = setInterval(() => {
                remaining -= 1;
                const label = $('[data-remaining]', node);
                if (label) label.textContent = String(remaining);
                if (remaining <= 0) {
                    clearInterval(timer);
                    node.remove();
                    transientArea.innerHTML = '<p class="tiny muted mb-0">The transient node was removed.</p>';
                    log('transient node removed');
                }
            }, 1000);
            log('transient node spawned');
        });
    }

    /* --------------------------------------------------------------- polling --- */
    let statusTimer = null;
    let statusPolls = 0;
    const statusBadge = $('#status-badge');
    const statusOutput = $('#status-output');
    const statusBar = $('#status-bar');

    async function pollStatus() {
        try {
            const response = await fetch('/api/status/next', { method: 'POST' });
            const data = await response.json();
            statusPolls += 1;
            statusBadge.textContent = data.state;
            statusBadge.className = 'badge ' + (data.state === 'ready' ? 'badge-ok' : 'badge-warn');
            statusOutput.textContent = 'poll #' + statusPolls + ' · ' + JSON.stringify(data);
            statusBar.style.width = Math.min(100, statusPolls * 34) + '%';
            log('status poll #' + statusPolls + ': ' + data.state);
        } catch (error) {
            statusOutput.textContent = 'poll failed: ' + error.message;
        }
    }

    if ($('#status-start')) {
        $('#status-start').addEventListener('click', () => {
            if (statusTimer) return;
            statusBadge.textContent = 'polling';
            statusBadge.className = 'badge badge-sky';
            pollStatus();
            statusTimer = setInterval(pollStatus, 1000);
            log('status polling started');
        });
        $('#status-stop').addEventListener('click', () => {
            clearInterval(statusTimer);
            statusTimer = null;
            statusBadge.textContent = 'stopped';
            statusBadge.className = 'badge';
            log('status polling stopped');
        });
        $('#status-reset').addEventListener('click', async () => {
            await fetch('/api/status/reset', { method: 'POST' });
            statusPolls = 0;
            statusBar.style.width = '0%';
            statusBadge.textContent = 'idle';
            statusBadge.className = 'badge';
            statusOutput.textContent = 'Reset. No status yet.';
            log('status polling reset');
        });
    }

    /* ------------------------------------------------------------------- SSE --- */
    let source = null;
    const sseBadge = $('#sse-badge');
    const sseEvents = $('#sse-events');

    if ($('#sse-start')) {
        $('#sse-start').addEventListener('click', () => {
            if (source) return;
            sseEvents.innerHTML = '';
            sseBadge.textContent = 'connecting…';
            sseBadge.className = 'badge badge-warn';
            source = new EventSource('/api/events');

            source.addEventListener('open', () => {
                sseBadge.textContent = 'connected';
                sseBadge.className = 'badge badge-ok';
                log('SSE connected');
            });

            source.addEventListener('tick', (event) => {
                const data = JSON.parse(event.data);
                const li = document.createElement('li');
                li.setAttribute('data-testid', 'sse-event');
                li.innerHTML = '<span></span><span class="badge badge-sky"></span>';
                li.firstChild.textContent = data.message;
                li.lastChild.textContent = 'step ' + data.step;
                sseEvents.appendChild(li);
                log('SSE tick ' + data.step + ': ' + data.message);
                if (data.step === 4) {
                    source.close();
                    source = null;
                    sseBadge.textContent = 'completed';
                    sseBadge.className = 'badge badge-ok';
                }
            });

            source.addEventListener('error', () => {
                sseBadge.textContent = 'closed';
                sseBadge.className = 'badge badge-danger';
                if (source) {
                    source.close();
                    source = null;
                }
                log('SSE connection closed');
            });
        });

        $('#sse-stop').addEventListener('click', () => {
            if (source) {
                source.close();
                source = null;
                sseBadge.textContent = 'closed';
                sseBadge.className = 'badge';
                log('SSE disconnected by user');
            }
        });
    }

    /* --------------------------------------------------------------- infinite --- */
    const feed = $('#feed');
    if (feed) {
        const list = $('#feed-list');
        const spinner = $('#feed-spinner');
        const end = $('#feed-end');
        const info = $('#feed-info');
        let nextPage = 0;
        let hasNext = true;
        let loading = false;

        async function loadFeed(reset) {
            if (loading || (!hasNext && !reset)) return;
            loading = true;
            spinner.hidden = false;
            if (reset) {
                nextPage = 0;
                hasNext = true;
                list.innerHTML = '';
                end.hidden = true;
                feed.scrollTop = 0;
            }
            try {
                const response = await fetch('/api/items?page=' + nextPage + '&size=5');
                const data = await response.json();
                data.items.forEach((item) => {
                    const li = document.createElement('li');
                    li.setAttribute('data-testid', 'feed-item');
                    li.innerHTML = '<span><strong></strong> <span class="tiny muted"></span></span><span class="badge badge-sky"></span>';
                    li.querySelector('strong').textContent = item.name;
                    li.querySelector('.tiny').textContent = '· ' + item.owner;
                    li.lastElementChild.textContent = item.status;
                    list.appendChild(li);
                });
                nextPage = data.page + 1;
                hasNext = data.hasNext;
                end.hidden = hasNext;
                info.textContent = 'Loaded ' + list.children.length + ' of ' + data.total + ' items · page ' + (data.page + 1);
                log('feed page loaded: ' + (data.page + 1) + ' (total ' + list.children.length + ')');
            } catch (error) {
                info.textContent = 'Feed failed: ' + error.message;
                log('feed error: ' + error.message);
            } finally {
                loading = false;
                spinner.hidden = true;
            }
        }

        feed.addEventListener('scroll', () => {
            if (feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 40) {
                loadFeed(false);
            }
        });
        $('#feed-more').addEventListener('click', () => loadFeed(false));
        $('#feed-reset').addEventListener('click', () => loadFeed(true));
        loadFeed(true);
    }

    /* ------------------------------------------------------------------ lazy --- */
    const lazyImages = $$('[data-lazy]');
    const loadImage = (img) => {
        if (!img.dataset.src) return;
        img.src = img.dataset.src;
        img.removeAttribute('data-lazy');
        log('lazy image loaded: ' + img.dataset.src);
    };
    if (lazyImages.length) {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        loadImage(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '80px' });
            lazyImages.forEach((img) => observer.observe(img));
        } else {
            lazyImages.forEach(loadImage);
        }
        $('#force-lazy').addEventListener('click', () => {
            $$('[data-lazy]').forEach(loadImage);
            toast('All images forced to load', 'ok');
        });
    }

    /* ---------------------------------------------------------------- shadow --- */
    const host = $('#shadow-playground');
    if (host && host.attachShadow) {
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = [
            '<style>',
            ':host { display:block; padding:16px; border:1px dashed #a5b4fc; border-radius:12px; background:#eef2ff; font-family:"Segoe UI",system-ui,sans-serif; color:#0f172a; }',
            'h3 { margin:0 0 6px; font-size:15px; color:#3730a3; }',
            'p { font-size:12.5px; color:#475569; margin:0 0 12px; }',
            'label { display:block; font-size:11px; font-weight:800; letter-spacing:.05em; text-transform:uppercase; color:#6366f1; margin-bottom:4px; }',
            'button { padding:7px 12px; border:0; border-radius:8px; background:#4f46e5; color:#fff; font-weight:700; cursor:pointer; }',
            'input { padding:7px 10px; border:1px solid #c7d2fe; border-radius:8px; font:inherit; width:100%; max-width:280px; }',
            'output { display:block; margin-top:8px; font-family:Consolas,monospace; font-size:12px; color:#3730a3; }',
            '.nested { margin-top:14px; padding:12px; border:1px dashed #818cf8; border-radius:9px; }',
            '</style>',
            '<h3><slot name="title">Default shadow title</slot></h3>',
            '<p>Shadow-scoped CSS cannot leak out, and page CSS does not leak in.</p>',
            '<label for="shadow-input">Shadow input</label>',
            '<input id="shadow-input" data-testid="shadow-input" placeholder="Type inside the shadow root">',
            '<div class="flex gap-8 wrap center mt-12">',
            '  <button type="button" data-testid="shadow-button">Shadow button</button>',
            '  <span class="badge">open root</span>',
            '</div>',
            '<output data-testid="shadow-output">0 interactions</output>',
            '<div class="nested" id="shadow-nested"></div>'
        ].join('');

        let clicks = 0;
        const shadowButton = root.querySelector('[data-testid="shadow-button"]');
        const shadowOutput = root.querySelector('[data-testid="shadow-output"]');
        shadowButton.addEventListener('click', () => {
            clicks += 1;
            const value = root.querySelector('[data-testid="shadow-input"]').value;
            shadowOutput.textContent = clicks + ' interaction(s)' + (value ? ' · input: ' + value : '');
            log('shadow button clicked: ' + clicks);
        });

        const nestedRoot = root.getElementById('shadow-nested').attachShadow({ mode: 'open' });
        nestedRoot.innerHTML = [
            '<style>',
            '.box { padding:10px; border-radius:8px; background:#fff; border:1px solid #c7d2fe; }',
            'p { margin:0 0 8px; font-size:11px; font-family:"Segoe UI",sans-serif; color:#64748b; }',
            'button { padding:5px 9px; border:1px solid #6366f1; border-radius:7px; background:#fff; color:#4338ca; font-weight:700; cursor:pointer; font-size:11px; }',
            '</style>',
            '<div class="box"><p>Nested shadow root</p>',
            '<button type="button" data-testid="nested-shadow-button">Nested action</button></div>'
        ].join('');
        nestedRoot.querySelector('button').addEventListener('click', () => {
            toast('Nested shadow action', 'ok');
            log('nested shadow button clicked');
        });
    }

    /* ---------------------------------------------------------------- iframe --- */
    const frameSlot = $('#frame-slot');
    if (frameSlot) {
        $('#inject-frame').addEventListener('click', () => {
            if ($('#runtime-frame')) {
                toast('Frame is already inserted', 'warn');
                return;
            }
            frameSlot.innerHTML = '';
            const frame = document.createElement('iframe');
            frame.id = 'runtime-frame';
            frame.name = 'runtime-frame';
            frame.title = 'Runtime editor frame';
            frame.src = '/frames/editor';
            frame.height = '220';
            frame.style.width = '100%';
            frame.style.border = '1px solid var(--line)';
            frame.style.borderRadius = '10px';
            frame.setAttribute('data-testid', 'runtime-frame');
            frame.addEventListener('load', () => log('runtime frame loaded'));
            frameSlot.appendChild(frame);
            log('runtime frame inserted');
        });
        $('#eject-frame').addEventListener('click', () => {
            const frame = $('#runtime-frame');
            if (!frame) return;
            frame.remove();
            frameSlot.innerHTML = '<p class="small muted mb-0">Runtime frame removed.</p>';
            log('runtime frame removed');
        });
    }

    /* --------------------------------------------------------------- mutation --- */
    const mutationArea = $('#mutation-area');
    if (mutationArea) {
        let mutationCount = 0;
        new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) log('mutation: node added → ' + node.textContent.trim().slice(0, 60));
                    });
                    mutation.removedNodes.forEach((node) => {
                        if (node.nodeType === 1) log('mutation: node removed → ' + node.textContent.trim().slice(0, 60));
                    });
                }
            });
        }).observe(mutationArea, { childList: true, subtree: true });

        $('#mutate-add').addEventListener('click', () => {
            mutationCount += 1;
            const li = document.createElement('li');
            li.setAttribute('data-testid', 'mutation-node');
            li.innerHTML = '<span>Observed node ' + mutationCount + '</span><span class="badge badge-brand">new</span>';
            mutationArea.appendChild(li);
        });
        $('#mutate-clear').addEventListener('click', () => {
            mutationArea.innerHTML = '';
            log('mutation: all nodes cleared');
        });
    }
})();
