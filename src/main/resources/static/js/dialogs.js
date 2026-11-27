/* Dialogs page: native dialogs, custom modal confirmation, toasts, drawer status. */
(function () {
    'use strict';

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const log = (message) => (window.PG && PG.log ? PG.log(message) : console.debug(message));
    const toast = (message, type) => (window.PG && PG.toast ? PG.toast(message, type) : null);

    const output = $('#native-dialog-output');
    const setOutput = (value) => { if (output) output.textContent = value; };

    /* ------------------------------------------------------------- window.* --- */
    const alertButton = $('#btn-alert');
    if (alertButton) {
        alertButton.addEventListener('click', () => {
            window.alert('This is a native alert from the playground.');
            setOutput('alert dismissed');
            log('native alert dismissed');
        });
    }

    const confirmButton = $('#btn-confirm');
    if (confirmButton) {
        confirmButton.addEventListener('click', () => {
            const accepted = window.confirm('Do you want to continue?');
            setOutput('confirm → ' + accepted);
            log('native confirm: ' + accepted);
        });
    }

    const promptButton = $('#btn-prompt');
    if (promptButton) {
        promptButton.addEventListener('click', () => {
            const value = window.prompt('What is your name?', 'Ada');
            setOutput(value === null ? 'prompt → cancelled' : 'prompt → ' + value);
            log('native prompt: ' + value);
        });
    }

    /* ----------------------------------------------------------- native dialog --- */
    const nativeDialog = $('#dlg-native');
    const nonModal = $('#dlg-nonmodal');

    if ($('#open-native-dialog') && nativeDialog) {
        $('#open-native-dialog').addEventListener('click', () => {
            nativeDialog.showModal();
            log('native dialog showModal()');
        });
        nativeDialog.addEventListener('close', () => {
            setOutput('native <dialog> closed → ' + (nativeDialog.returnValue || 'no value'));
            log('native dialog closed: ' + nativeDialog.returnValue);
        });
        nativeDialog.addEventListener('click', (event) => {
            if (event.target === nativeDialog) nativeDialog.close('backdrop');
        });
    }

    if ($('#open-nonmodal') && nonModal) {
        $('#open-nonmodal').addEventListener('click', () => {
            nonModal.show();
            log('non-modal dialog shown');
        });
    }

    $$('[data-close-native]').forEach((button) => {
        button.addEventListener('click', () => {
            const dialog = button.closest('dialog');
            if (dialog) {
                dialog.close('button');
                log('dialog closed via button');
            }
        });
    });

    /* --------------------------------------------------------------- delete --- */
    const deleteButton = $('#delete-account');
    if (deleteButton) {
        deleteButton.addEventListener('click', () => {
            const confirmInput = $('#delete-confirm');
            if (confirmInput) confirmInput.value = '';
            if (window.PG && PG.openModal) PG.openModal('dlg-delete');
            log('delete confirmation opened');
        });
    }

    const deleteConfirm = $('#delete-confirm-yes');
    if (deleteConfirm) {
        deleteConfirm.addEventListener('click', () => {
            const input = $('#delete-confirm');
            const status = $('#account-status');
            if (!input || input.value.trim() !== 'DELETE') {
                toast('Type DELETE to confirm', 'warn');
                if (input) {
                    input.classList.add('is-invalid');
                    input.focus();
                }
                log('delete blocked: confirmation text mismatch');
                return;
            }
            input.classList.remove('is-invalid');
            if (window.PG && PG.closeModal) PG.closeModal('dlg-delete');
            if (status) {
                status.className = 'alert alert-danger mt-16';
                status.innerHTML = '<span class="alert-icon">×</span><div class="alert-body"><strong>Account deleted</strong>The confirmation was accepted.</div>';
                status.setAttribute('data-testid', 'account-status');
            }
            toast('Account deleted', 'danger');
            log('account deleted');
        });
    }

    /* ---------------------------------------------------------------- toasts --- */
    $('#toast-ok').addEventListener('click', () => { toast('Everything saved successfully', 'ok'); log('toast: ok'); });
    $('#toast-info').addEventListener('click', () => { toast('A new version is available', 'info'); log('toast: info'); });
    $('#toast-danger').addEventListener('click', () => { toast('Deployment failed', 'danger'); log('toast: danger'); });
    $('#toast-persistent').addEventListener('click', () => {
        const el = toast('Persistent toast — dismiss me manually', 'warn', 0);
        if (el) el.setAttribute('data-testid', 'toast-persistent-item');
        log('toast: persistent');
    });
    $('#toast-stack-clear').addEventListener('click', () => {
        const stack = $('#toast-stack');
        if (stack) stack.innerHTML = '';
        log('toast stack cleared');
    });

    /* ---------------------------------------------------------------- drawer --- */
    const applyFilters = $('#apply-filters');
    if (applyFilters) {
        applyFilters.addEventListener('click', () => {
            const status = $('#filter-status').value;
            const query = $('#filter-search').value;
            if (window.PG && PG.closeDrawer) PG.closeDrawer('drawer-filters');
            toast('Filters applied: ' + status + (query ? ' · “' + query + '”' : ''), 'ok');
            log('filters applied: ' + status + ' ' + query);
        });
    }

    const detailsDrawer = $('#drawer-details');
    const drawerStatus = $('#drawer-status');
    if (detailsDrawer && drawerStatus) {
        new MutationObserver(() => {
            const open = detailsDrawer.classList.contains('is-open');
            drawerStatus.textContent = 'drawer: ' + (open ? 'open' : 'closed');
            drawerStatus.className = 'badge ' + (open ? 'badge-sky' : '');
        }).observe(detailsDrawer, { attributes: true, attributeFilter: ['class'] });
    }
})();
