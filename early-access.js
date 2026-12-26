(() => {
  'use strict';
  const endpoint = 'https://cloud.sunpointbeacon.com/v1/public/early-access';
  const form = document.querySelector('#apply');
  const fields = form.querySelector('fieldset');
  const result = document.querySelector('#result');
  const button = form.querySelector('button');
  button.disabled = false;
  async function send(path, options = {}) {
    const response = await fetch(endpoint + path, {
      credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(18000), ...options
    });
    const json = await response.json();
    if (!response.ok) {
      result.textContent = json.error || '';
      throw new Error();
    }
    return json;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    fields.disabled = true;
    result.classList.remove('form-error');
    result.textContent = '';
    button.textContent = 'Submitting…';
    try {
      const { token } = await send('/challenge');
      if (!token) throw new Error();
      const reply = await send('', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...data, token})
      });
      if (!reply.received) throw new Error();
      form.reset();
      form.hidden = true;
      result.innerHTML = '<h2>Application received</h2><p>Thank you for volunteering. We’ll email you if we have a spot that fits your setup. You can try the live demo while you wait.</p><a class="button" href="https://cloud.sunpointbeacon.com/demo/login?signup=1">Try the live demo</a>';
    } catch {
      fields.disabled = false;
      button.textContent = 'Submit application';
      result.classList.add('form-error');
      if (!result.textContent) result.textContent = 'We couldn’t confirm your application. Your answers are still here. Please try again.';
    }
    result.focus();
  });
})();
