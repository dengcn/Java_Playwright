/* iframes page: dynamic frame + frame inside an open shadow root. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));

    const holder = $('#dynamic-frame-holder');
    if (holder) {
        $('#add-dynamic-frame').addEventListener('click', () => {
            if ($('#injected-frame')) {
                log('dynamic frame already present');
                return;
            }
            holder.innerHTML = '';
            const frame = document.createElement('iframe');
            frame.id = 'injected-frame';
            frame.name = 'injected-frame';
            frame.title = 'Injected editor frame';
            frame.height = '220';
            frame.style.width = '100%';
            frame.style.border = '1px solid var(--line)';
            frame.style.borderRadius = '10px';
            frame.setAttribute('data-testid', 'injected-frame');
            frame.src = '/frames/editor';
            frame.addEventListener('load', () => log('dynamic frame loaded: /frames/editor'));
            holder.appendChild(frame);
            log('dynamic frame inserted into the DOM');
        });

        $('#remove-dynamic-frame').addEventListener('click', () => {
            const frame = $('#injected-frame');
            if (frame) {
                frame.remove();
                holder.innerHTML = '<p class="small muted mb-0">Frame removed. Insert it again to practise waiting for a new document.</p>';
                log('dynamic frame removed');
            }
        });
    }

    const shadowHost = $('#shadow-frame-host');
    if (shadowHost && shadowHost.attachShadow) {
        const root = shadowHost.attachShadow({ mode: 'open' });
        root.innerHTML = [
            '<style>',
            ':host { display:block; }',
            '.box { padding:12px; border:1px dashed #a5b4fc; border-radius:10px; background:#eef2ff; }',
            '.label { font: 700 11px "Segoe UI", sans-serif; color:#3730a3; margin-bottom:8px; display:block; }',
            'iframe { width:100%; height:170px; border:1px solid #c7d2fe; border-radius:8px; background:#fff; }',
            '</style>',
            '<div class="box"><span class="label">iframe inside shadow root (mode: open)</span>',
            '<iframe id="shadow-embedded-frame" name="shadow-frame" title="Shadow frame" data-testid="shadow-embedded-frame" src="/frames/editor"></iframe>',
            '</div>'
        ].join('');
        log('shadow-root frame created');
    }

    window.addEventListener('message', (event) => {
        const data = event.data;
        if (data && data.frame) {
            log('message from ' + data.frame + ': ' + JSON.stringify(data));
        }
    });
})();
