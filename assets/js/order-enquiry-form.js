/* Individual enquiry form handler for order-info page. */
(() => {
  'use strict';
  const form = document.getElementById('cf-order-enquiry-form');
  if (!form) return;

  const statusEl = form.querySelector('.cf-enquiry-form__status');
  const copyBtn = form.querySelector('[data-enquiry-copy]');
  const whatsappNumber = (window.CRAVEFINITY_SETTINGS && window.CRAVEFINITY_SETTINGS.whatsappNumber)
    ? String(window.CRAVEFINITY_SETTINGS.whatsappNumber).replace(/\D/g, '')
    : '916381718644';

  function buildMessage() {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const topic = String(data.get('topic') || '').trim();
    const fulfilment = String(data.get('fulfilment') || '').trim();
    const date = String(data.get('date') || '').trim();
    const message = String(data.get('message') || '').trim();

    const lines = ['Hi Cravefinity! I have an enquiry from the website.', ''];
    if (name) lines.push('Name: ' + name);
    if (phone) lines.push('Phone: ' + phone);
    if (topic) lines.push('Enquiry type: ' + topic);
    if (fulfilment && fulfilment !== 'No preference') lines.push('Preferred fulfilment: ' + fulfilment);
    if (date) lines.push('Preferred date: ' + date);
    if (message) {
      lines.push('');
      lines.push('Details:');
      lines.push(message);
    }
    return lines.join('\n');
  }

  function setStatus(text) {
    if (!statusEl) return;
    statusEl.textContent = text;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const text = buildMessage();
    const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(text);
    setStatus('Opening WhatsApp with your enquiry draft...');
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!form.reportValidity()) return;
      const text = buildMessage();
      try {
        await navigator.clipboard.writeText(text);
        setStatus('Enquiry message copied to clipboard.');
      } catch {
        setStatus('Could not copy automatically. Please use Send via WhatsApp.');
      }
    });
  }
})();
