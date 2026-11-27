/* Media page: upload, download, clipboard, players, canvas. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    const progress = $('#upload-progress');
    const percent = $('#upload-percent');
    const label = $('#upload-label');
    const resultBox = $('#upload-result code');
    const droppedList = $('#media-dropped-list');

    function paintProgress(value) {
        if (progress) progress.style.width = value + '%';
        if (percent) percent.textContent = Math.round(value) + '%';
    }

    async function uploadFiles(files) {
        if (!files || !files.length) return;
        const formData = new FormData();
        Array.from(files).forEach((file) => formData.append('file', file));

        if (label) label.textContent = 'Uploading ' + files.length + ' file(s)…';
        paintProgress(30);
        droppedList.innerHTML = '';
        Array.from(files).forEach((file) => {
            const li = document.createElement('li');
            li.setAttribute('data-testid', 'uploaded-file');
            li.innerHTML = '<span>📄 <span class="name"></span></span><span class="tiny muted size"></span>';
            li.querySelector('.name').textContent = file.name;
            li.querySelector('.size').textContent = Math.ceil(file.size / 1024) + ' KB';
            droppedList.appendChild(li);
        });

        try {
            paintProgress(65);
            const response = await fetch('/api/upload', { method: 'POST', body: formData });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const data = await response.json();
            paintProgress(100);
            if (label) label.textContent = 'Uploaded ' + data.count + ' file(s)';
            if (resultBox) resultBox.textContent = JSON.stringify(data, null, 2);
            toast('Uploaded ' + data.count + ' file(s)', 'ok');
            log('upload complete: ' + data.files.map((f) => f.name).join(', '));
        } catch (error) {
            if (label) label.textContent = 'Upload failed';
            paintProgress(0);
            if (resultBox) resultBox.textContent = 'Upload failed: ' + error.message;
            toast('Upload failed', 'danger');
            log('upload failed: ' + error.message);
        }
    }

    /* --------------------------------------------------------------- dropzone --- */
    const zone = $('#media-dropzone');
    const zoneInput = $('#media-dropzone-input');
    if (zone && zoneInput) {
        zone.addEventListener('click', () => zoneInput.click());
        zone.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                zoneInput.click();
            }
        });
        ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (event) => {
            event.preventDefault();
            zone.classList.add('is-over');
        }));
        ['dragleave', 'drop'].forEach((type) => zone.addEventListener(type, () => zone.classList.remove('is-over')));
        zone.addEventListener('drop', (event) => {
            event.preventDefault();
            if (event.dataTransfer.files.length) uploadFiles(event.dataTransfer.files);
        });
        zoneInput.addEventListener('change', () => uploadFiles(zoneInput.files));
    }

    /* --------------------------------------------------------------- preview --- */
    const imageInput = $('#image-input');
    if (imageInput) {
        imageInput.addEventListener('change', () => {
            const file = imageInput.files[0];
            const name = $('#image-input-name');
            const wrap = $('#image-preview-wrap');
            const preview = $('#image-preview');
            if (!file) {
                name.textContent = 'No file selected';
                wrap.hidden = true;
                return;
            }
            name.textContent = file.name + ' · ' + Math.ceil(file.size / 1024) + ' KB';
            preview.src = URL.createObjectURL(file);
            wrap.hidden = false;
            log('image selected: ' + file.name);
        });
    }

    /* -------------------------------------------------------------- download --- */
    const blobDownload = $('#blob-download');
    if (blobDownload) {
        blobDownload.addEventListener('click', async () => {
            const status = $('#download-status');
            try {
                status.textContent = 'fetching…';
                const response = await fetch('/api/download');
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'playground-report.txt';
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
                status.textContent = 'downloaded (' + blob.size + ' bytes)';
                toast('Blob download started', 'ok');
                log('blob download: ' + blob.size + ' bytes');
            } catch (error) {
                status.textContent = 'failed';
                log('blob download failed: ' + error.message);
            }
        });
    }

    /* ------------------------------------------------------------- clipboard --- */
    const copyButton = $('#copy-button');
    if (copyButton) {
        copyButton.addEventListener('click', async () => {
            const value = $('#copy-value').value;
            const status = $('#copy-status');
            try {
                await navigator.clipboard.writeText(value);
                status.textContent = 'copied';
                status.className = 'badge badge-ok';
                toast('Copied: ' + value, 'ok');
                log('clipboard copy: ' + value);
            } catch (error) {
                status.textContent = 'blocked';
                status.className = 'badge badge-danger';
                log('clipboard copy failed: ' + error.message);
            }
        });
    }

    const pasteButton = $('#paste-button');
    if (pasteButton) {
        pasteButton.addEventListener('click', async () => {
            const status = $('#paste-status');
            try {
                const text = await navigator.clipboard.readText();
                $('#paste-target').value = text;
                status.textContent = 'Pasted: ' + text;
                log('clipboard paste: ' + text);
            } catch (error) {
                status.textContent = 'Clipboard read blocked — grant clipboard-read permission.';
                log('clipboard read failed: ' + error.message);
            }
        });
    }

    /* ----------------------------------------------------------------- video --- */
    const video = $('#media-video');
    if (video) {
        const state = $('#video-state');
        const paint = () => {
            state.textContent = (video.paused ? 'paused' : 'playing') + ' · ' + video.currentTime.toFixed(1) + 's' + (video.muted ? ' · muted' : '');
        };
        $('#video-play').addEventListener('click', () => {
            video.play().then(() => log('video play')).catch((error) => log('video play blocked: ' + error.message));
        });
        $('#video-pause').addEventListener('click', () => {
            video.pause();
            log('video pause');
        });
        $('#video-mute').addEventListener('click', () => {
            video.muted = !video.muted;
            $('#video-mute').textContent = video.muted ? 'Unmute' : 'Mute';
            log('video muted: ' + video.muted);
            paint();
        });
        ['play', 'pause', 'timeupdate', 'volumechange', 'ended'].forEach((type) => video.addEventListener(type, paint));
        video.addEventListener('loadedmetadata', () => log('video metadata loaded: ' + video.duration.toFixed(1) + 's'));
        paint();
    }

    /* ----------------------------------------------------------------- audio --- */
    const audio = $('#media-audio');
    if (audio) {
        const state = $('#audio-state');
        const volume = $('#audio-volume');
        const paint = () => { state.textContent = audio.paused ? 'paused' : 'playing'; };
        $('#audio-play').addEventListener('click', () => {
            audio.play().then(() => log('audio play')).catch((error) => log('audio play blocked: ' + error.message));
        });
        $('#audio-pause').addEventListener('click', () => {
            audio.pause();
            log('audio pause');
        });
        volume.addEventListener('input', () => {
            audio.volume = Number(volume.value);
            log('audio volume: ' + volume.value);
        });
        audio.volume = Number(volume.value);
        ['play', 'pause', 'ended'].forEach((type) => audio.addEventListener(type, paint));
        paint();
    }

    /* ---------------------------------------------------------------- canvas --- */
    const canvas = $('#media-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const download = $('#canvas-download');

        function refreshDownload() {
            if (download) download.href = canvas.toDataURL('image/png');
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#fbfcff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            for (let y = 40; y <= 160; y += 30) {
                ctx.beginPath();
                ctx.moveTo(40, y);
                ctx.lineTo(400, y);
                ctx.stroke();
            }
            const bars = [60, 95, 45, 130, 110];
            bars.forEach((height, i) => {
                const x = 60 + i * 66;
                ctx.fillStyle = i === 3 ? '#0ea5e9' : '#4f46e5';
                ctx.fillRect(x, 180 - height, 40, height);
                ctx.fillStyle = '#0f172a';
                ctx.font = '11px Segoe UI';
                ctx.fillText(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i], x + 4, 194);
            });
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 12px Segoe UI';
            ctx.fillText('Runs per day', 40, 22);
            refreshDownload();
            log('canvas chart drawn');
        }

        let drawing = false;
        let last = null;
        const point = (event) => {
            const rect = canvas.getBoundingClientRect();
            return {
                x: (event.clientX - rect.left) * (canvas.width / rect.width),
                y: (event.clientY - rect.top) * (canvas.height / rect.height)
            };
        };

        canvas.addEventListener('pointerdown', (event) => {
            drawing = true;
            last = point(event);
        });
        canvas.addEventListener('pointermove', (event) => {
            if (!drawing) return;
            const p = point(event);
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(last.x, last.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
            last = p;
            refreshDownload();
        });
        canvas.addEventListener('pointerup', () => { drawing = false; log('canvas freehand stroke'); });
        canvas.addEventListener('pointerleave', () => { drawing = false; });

        $('#media-draw').addEventListener('click', draw);
        $('#media-clear').addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            refreshDownload();
            log('canvas cleared');
        });

        draw();
    }
})();
