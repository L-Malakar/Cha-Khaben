/* ==========================================================================
   Cha Khaben — dialogs & forms
   --------------------------------------------------------------------------
   1. Dialog plumbing: open, close, backdrop click, scroll lock
   2. Mobile menu
   3. Forms: validation + delivery (form service / email / demo)
   4. Section links inside dialogs (close first, then scroll)

   Markup contract
     data-open-dialog="<dialog id>"   on any button / link that opens a dialog
     data-close-dialog                 on any button that closes its dialog
     data-blend="<blend name>"         on an opener that pre-selects a blend
   ========================================================================== */
(function () {
  'use strict';

  const CONFIG = window.CHA_KHABEN_CONFIG || {};
  const FORMS = Object.assign(
    { order: { endpoint: '', email: '' }, contact: { endpoint: '', email: '' } },
    CONFIG.forms || {}
  );

  const nativeDialogs = typeof HTMLDialogElement === 'function' &&
    typeof HTMLDialogElement.prototype.showModal === 'function';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CLOSE_DELAY = 420;
  const closeTimers = new WeakMap();
  const lastTrigger = new WeakMap();

  function byId(id) { return document.getElementById(id); }
  function openDialogs() { return Array.prototype.slice.call(document.querySelectorAll('dialog[open]')); }
  function reduced() { return reducedMotion.matches; }

  /* 1. Dialog plumbing ----------------------------------------------------- */
  function syncScrollLock() {
    document.documentElement.classList.toggle('has-dialog', openDialogs().length > 0);
  }

  function openDialog(dialog, trigger) {
    if (!dialog) return;
    window.clearTimeout(closeTimers.get(dialog));
    closeTimers.delete(dialog);

    /* One dialog at a time: the mobile menu hands over to the next one. */
    openDialogs().forEach(function (other) { if (other !== dialog) closeDialog(other, true); });

    if (dialog.open) {
      /* Re-opening while it is still fading out: just bring it back. */
      if (!dialog.classList.contains('is-open')) {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () { dialog.classList.add('is-open'); });
        });
      }
      return;
    }
    dialog.classList.remove('is-open');
    lastTrigger.set(dialog, trigger || document.activeElement);

    if (nativeDialogs) dialog.showModal();
    else dialog.setAttribute('open', '');        /* very old browsers */

    /* Animate in: first frame renders the hidden state, next one the final. */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { dialog.classList.add('is-open'); });
    });

    const opener = dialog.querySelector('[data-close-dialog]');
    if (opener && !nativeDialogs) opener.focus();

    if (trigger && trigger.id === 'menuToggle') {
      trigger.setAttribute('aria-expanded', 'true');
    }
    syncScrollLock();
  }

  function closeDialog(dialog, immediate) {
    if (!dialog || !dialog.open) return;
    if (!nativeDialogs) dialog.removeAttribute('open');

    dialog.classList.remove('is-open');

    const finish = function () {
      if (nativeDialogs && dialog.open) dialog.close();
      syncScrollLock();
    };

    if (immediate || reduced()) finish();
    else closeTimers.set(dialog, window.setTimeout(finish, CLOSE_DELAY));

    const toggle = byId('menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function initDialogs() {
    document.querySelectorAll('dialog.modal').forEach(function (dialog) {
      dialog.addEventListener('cancel', function (e) {      /* Escape key */
        e.preventDefault();
        closeDialog(dialog);
      });
      /* Clicks on the dimmed area target the <dialog> itself. */
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) closeDialog(dialog);
      });
      dialog.addEventListener('close', function () {
        window.clearTimeout(closeTimers.get(dialog));
        dialog.classList.remove('is-open');
        syncScrollLock();
        const back = lastTrigger.get(dialog);
        if (back && !openDialogs().length && typeof back.focus === 'function') back.focus();
      });
    });

    /* Delegated so every opener (nav, cards, footer, menu sheet) just works. */
    document.addEventListener('click', function (e) {
      const closer = e.target.closest('[data-close-dialog]');
      if (closer) {
        e.preventDefault();
        closeDialog(closer.closest('dialog'));
        return;
      }

      const opener = e.target.closest('[data-open-dialog]');
      if (!opener) return;
      e.preventDefault();
      const dialog = byId(opener.getAttribute('data-open-dialog'));
      const blend = opener.getAttribute('data-blend');

      openDialog(dialog, opener);

      if (blend) {
        const select = byId('orderBlend');
        if (select) select.value = blend;
      }

      /* If the opener lives inside another dialog (the menu sheet), that one
         has already been closed by openDialog(). */
    });

    /* Section links inside a dialog (the brewing guide's "Start a 4:30 timer"):
       close the dialog, then let the page scroll to the target. */
    document.querySelectorAll('dialog.modal a[href^="#"]').forEach(function (link) {
      if (link.closest('#menuDialog')) return;          /* handled by initMenu() */
      link.addEventListener('click', function (e) {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        closeDialog(link.closest('dialog'), true);
        target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
      });
    });

    /* Fallback for browsers without showModal(): Escape + a simple backdrop. */
    if (!nativeDialogs) {
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        const dialogs = openDialogs();
        if (dialogs.length) closeDialog(dialogs[dialogs.length - 1]);
      });
      document.addEventListener('click', function (e) {
        const dialogs = openDialogs();
        if (!dialogs.length || e.target.closest('dialog')) return;
        closeDialog(dialogs[dialogs.length - 1]);
      });
    }
  }

  /* 2. Mobile menu -------------------------------------------------------- */
  function initMenu() {
    const toggle = byId('menuToggle');
    const menu = byId('menuDialog');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      if (menu.open) closeDialog(menu);
      else openDialog(menu, toggle);
    });

    /* Section links: close the sheet first, then let the anchor scroll. */
    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        closeDialog(menu, true);
        target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* 3. Forms --------------------------------------------------------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function fieldError(input) {
    const value = input.value.trim();
    if (input.type === 'email' && value && !EMAIL_RE.test(value)) return 'Please enter a valid email address.';
    if (input.required && !value) {
      if (input.type === 'checkbox' || input.type === 'radio') return 'Please choose an option.';
      return `Please fill in your ${labelFor(input)}.`;
    }
    if (input.type === 'number' && value && (!/^\d+$/.test(value) || +value < +input.min || +value > +input.max)) {
      return `Quantity must be a whole number between ${input.min} and ${input.max}.`;
    }
    return '';
  }

  function labelFor(input) {
    const label = input.id && document.querySelector(`label[for="${input.id}"]`);
    const text = label ? label.textContent : input.name;
    return text.toLowerCase().replace(/\s*\(.*\)\s*/, '').replace(/^(your|please)\s+/i, '');
  }

  function validate(form) {
    let firstInvalid = null;
    form.querySelectorAll('input:not(.hp-field), select, textarea').forEach(function (input) {
      const message = fieldError(input);
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      input.classList.toggle('is-invalid', !!message);
      if (message && !firstInvalid) firstInvalid = { input: input, message: message };
    });
    return firstInvalid;
  }

  function showError(form, message) {
    const box = form.querySelector('.form-error');
    if (box) box.textContent = message || '';
  }

  function collect(form) {
    const data = {};
    new FormData(form).forEach(function (value, key) {
      if (key === '_gotcha') return;
      data[key] = typeof value === 'string' ? value.trim() : value;
    });
    return data;
  }

  function orderLines(data) {
    return [
      `Blend: ${data.blend}`,
      `Quantity: ${data.quantity} tin(s)`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Notes: ${data.notes || '(none)'}`
    ];
  }

  function plainTextFor(kind, data) {
    if (kind === 'order') {
      return ['Order for Cha Khaben:', `Blend: ${data.blend}`, `Quantity: ${data.quantity} tin(s)`,
        `Name: ${data.name}`, `Email: ${data.email}`, `Notes: ${data.notes || '(none)'}`].join('\n');
    }
    return [`Name: ${data.name}`, `Email: ${data.email}`, '', data.message].join('\n');
  }

  function mailtoFor(kind, data) {
    const address = FORMS[kind].email;
    let subject, body;
    if (kind === 'order') {
      subject = `Order: ${data.quantity} × ${data.blend}`;
      body = ['Hello Cha Khaben,', '', 'I would like to place this order:']
        .concat(orderLines(data), ['', 'Thank you.']).join('\n');
    } else {
      subject = `Message from ${data.name}`;
      body = [`Name: ${data.name}`, `Email: ${data.email}`, '', data.message].join('\n');
    }
    return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* Sends the submission. Returns a promise for { mode, ok, error }. */
  function deliver(kind, data, _form) {
    const cfg = FORMS[kind] || {};
    if (!cfg.endpoint) return Promise.resolve({ mode: cfg.email ? 'email' : 'demo', ok: true });

    const controller = new AbortController();
    const timer = window.setTimeout(function () { controller.abort(); }, 15000);
    return fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json().catch(function () { return {}; });
    }).then(function () {
      return { mode: 'endpoint', ok: true };
    }).catch(function () {
      return { mode: 'endpoint', ok: false, error: 'The form service could not be reached. Please try again, or email us.' };
    }).finally(function () { window.clearTimeout(timer); });
  }

  /* The text "Copy" puts on the clipboard, and the button labels. */
  let copyText = '';
  const copyLabels = { order: 'Copy the details', contact: 'Copy the message' };

  /* Shows the success panel. In email mode the mail app is never opened
     automatically: that pops up a system prompt (Firefox even blocks the page
     until it is dismissed). The visitor gets a button, plus one to copy. */
  function showSuccess(form, kind, result, data) {
    const success = byId(`${kind}Success`);
    const summary = byId(`${kind}Summary`);
    const title = byId(`${kind}SuccessTitle`);
    const mailLink = byId(`${kind}MailLink`);
    const copyButton = byId(`${kind}CopyBtn`);
    if (!success) return;

    const what = kind === 'order' ? `${data.quantity} × ${data.blend}` : 'your message';
    const line = kind === 'order'
      ? `Thanks ${data.name}! Your order of ${what} is noted for ${data.email}.`
      : `Thanks ${data.name}! Your message is noted for ${data.email}.`;
    const emailMode = result.ok && result.mode === 'email';

    if (result.ok && result.mode === 'endpoint') {
      if (title) title.textContent = kind === 'order' ? 'Order received!' : 'Message sent!';
      if (summary) summary.textContent = `${line} We'll reply to confirm.`;
    } else if (emailMode) {
      if (title) title.textContent = kind === 'order' ? 'Your order is ready to send' : 'Your message is ready to send';
      if (summary) {
        summary.textContent = `${line} Press the button below to open it in your email app, press send there, and we'll take it from here.` +
          ` If that doesn't work, write to ${FORMS[kind].email}.`;
      }
    } else if (result.ok) {
      if (title) title.textContent = kind === 'order' ? 'Order noted! (demo)' : 'Message noted! (demo)';
      if (summary) summary.textContent = `${line} This form is not connected yet, so nothing was sent. Connect it in js/config.js to receive real ${kind === 'order' ? 'orders.' : 'messages.'}`;
    } else {
      if (title) title.textContent = 'Something went wrong';
      if (summary) summary.textContent = result.error;
    }

    if (mailLink) {
      mailLink.hidden = !emailMode;
      if (emailMode) mailLink.href = mailtoFor(kind, data);
    }
    if (copyButton) {
      copyButton.hidden = !emailMode;
      copyButton.textContent = copyLabels[kind] || 'Copy';
      copyText = emailMode ? plainTextFor(kind, data) : '';
    }

    form.hidden = true;
    success.hidden = false;
    if (title) title.focus();
  }

  function bindForm(kind) {
    const form = byId(`${kind}Form`);
    const success = byId(`${kind}Success`);
    const again = byId(`${kind}AgainBtn`);
    const copyButton = byId(`${kind}CopyBtn`);
    if (!form || !success) return;

    form.addEventListener('input', function (e) {
      const input = e.target.closest('input, select, textarea');
      if (!input || !input.getAttribute('aria-invalid')) return;
      input.setAttribute('aria-invalid', 'false');
      input.classList.remove('is-invalid');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const invalid = validate(form);
      if (invalid) {
        showError(form, invalid.message);
        invalid.input.focus();
        return;
      }
      showError(form, '');

      const button = form.querySelector('[type="submit"]');
      const data = collect(form);
      const honeypot = new FormData(form).get('_gotcha');
      const original = button.textContent;

      if (honeypot) { showSuccess(form, kind, { ok: true, mode: 'demo' }, data); return; }

      const mode = FORMS[kind].endpoint ? 'endpoint' : (FORMS[kind].email ? 'email' : 'demo');
      if (mode === 'endpoint') {
        button.disabled = true;
        button.textContent = 'Sending…';
      }

      deliver(kind, data, form).then(function (result) {
        button.disabled = false;
        button.textContent = original;
        showSuccess(form, kind, result, data);
      });
    });

    if (again) {
      again.addEventListener('click', function () {
        success.hidden = true;
        form.hidden = false;
        form.reset();
        showError(form, '');
        const first = form.querySelector('input, select');
        if (first) first.focus();
      });
    }

    if (copyButton) {
      copyButton.addEventListener('click', function () {
        const label = copyLabels[kind] || 'Copy';
        if (!copyText || !navigator.clipboard) {
          copyButton.textContent = 'Please select the text above and copy it';
          return;
        }
        navigator.clipboard.writeText(copyText).then(function () {
          copyButton.textContent = 'Copied!';
        }).catch(function () {
          copyButton.textContent = 'Copying failed, please select the text above';
        }).finally(function () {
          window.setTimeout(function () { copyButton.textContent = label; }, 2500);
        });
      });
    }
  }

  initDialogs();
  initMenu();
  bindForm('order');
  bindForm('contact');
})();
