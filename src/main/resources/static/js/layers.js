/* Layers page: select a layer, raise/lower/hide, inspect computed stacking. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));

    const stage = $('#layer-stage');
    if (!stage) return;

    const layers = $$('.layer', stage);
    const selectedLabel = $('#stage-selected');
    let selected = layers.find((layer) => layer.dataset.layer === 'floating') || layers[0];

    const paintSelection = () => {
        layers.forEach((layer) => {
            const isSelected = layer === selected;
            layer.classList.toggle('is-selected', isSelected);
            layer.style.outline = isSelected ? '2px solid var(--brand)' : '';
            layer.style.outlineOffset = isSelected ? '2px' : '';
        });
        if (selectedLabel) selectedLabel.textContent = 'selected: ' + (selected ? selected.dataset.layer : 'none');
    };

    layers.forEach((layer) => {
        layer.addEventListener('click', (event) => {
            event.stopPropagation();
            selected = layer;
            paintSelection();
            log('layer selected: ' + layer.dataset.layer);
        });
        layer.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selected = layer;
                paintSelection();
            }
        });
    });

    const zOf = (layer) => Number(layer.style.zIndex || 0);

    const raise = $('#raise-layer');
    if (raise) {
        raise.addEventListener('click', () => {
            if (!selected) return;
            selected.style.zIndex = String(zOf(selected) + 10);
            const badge = $('.z', selected);
            if (badge) badge.textContent = 'z ' + zOf(selected);
            log('raised ' + selected.dataset.layer + ' to z-index ' + zOf(selected));
            paintSelection();
        });
    }

    const lower = $('#lower-layer');
    if (lower) {
        lower.addEventListener('click', () => {
            if (!selected) return;
            selected.style.zIndex = String(Math.max(0, zOf(selected) - 10));
            const badge = $('.z', selected);
            if (badge) badge.textContent = 'z ' + zOf(selected);
            log('lowered ' + selected.dataset.layer + ' to z-index ' + zOf(selected));
            paintSelection();
        });
    }

    const hide = $('#hide-layer');
    if (hide) {
        hide.addEventListener('click', () => {
            if (!selected) return;
            const hidden = selected.hidden;
            selected.hidden = !hidden;
            hide.textContent = hidden ? 'Hide selected' : 'Show selected';
            log('layer ' + selected.dataset.layer + ' ' + (hidden ? 'shown' : 'hidden'));
        });
    }

    const reset = $('#reset-layers');
    if (reset) {
        const original = new Map(layers.map((layer) => [layer, layer.style.zIndex]));
        reset.addEventListener('click', () => {
            layers.forEach((layer) => {
                layer.style.zIndex = original.get(layer);
                layer.hidden = false;
                const badge = $('.z', layer);
                if (badge) badge.textContent = 'z ' + layer.style.zIndex;
            });
            hide.textContent = 'Hide selected';
            selected = layers.find((layer) => layer.dataset.layer === 'floating') || layers[0];
            paintSelection();
            log('layer stack reset');
        });
    }

    const inspect = $('#inspect-layers');
    if (inspect) {
        inspect.addEventListener('click', () => {
            const body = $('#layer-inspector');
            if (!body) return;
            body.innerHTML = '';
            layers.forEach((layer) => {
                const computed = getComputedStyle(layer);
                const rect = layer.getBoundingClientRect();
                const tr = document.createElement('tr');
                tr.setAttribute('data-testid', 'layer-inspector-row');
                tr.innerHTML =
                    '<td><strong></strong></td>' +
                    '<td class="mono tiny"></td>' +
                    '<td class="mono tiny"></td>' +
                    '<td class="tiny"></td>' +
                    '<td class="mono tiny"></td>';
                tr.children[0].firstChild.textContent = layer.dataset.layer;
                tr.children[1].textContent = layer.style.zIndex || 'auto';
                tr.children[2].textContent = computed.zIndex;
                tr.children[3].textContent = computed.display;
                tr.children[4].textContent = Math.round(rect.width) + '×' + Math.round(rect.height) +
                    ' @ ' + Math.round(rect.left) + ',' + Math.round(rect.top);
                body.appendChild(tr);
            });
            log('inspected computed layer styles');
        });
    }

    const modalThenDrawer = $('#modal-then-drawer');
    if (modalThenDrawer) {
        modalThenDrawer.addEventListener('click', () => {
            if (window.PG && PG.openModal) PG.openModal('layer-modal-1');
            setTimeout(() => {
                if (window.PG && PG.openDrawer) PG.openDrawer('layer-drawer');
            }, 300);
            log('modal opened, then drawer above it');
        });
    }

    paintSelection();
})();
