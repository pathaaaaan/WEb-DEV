const form = document.querySelector('#signup-form, #signin-form');
const message = document.querySelector('#auth-message');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';

  const isSignup = form.id === 'signup-form';
  const formData = new FormData(form);
  const endpoint = isSignup ? '/signup' : '/login';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: formData.get('username'),
        password: formData.get('password'),
      }),
    });
    const result = await response.json();

    if (!response.ok) {
      message.textContent = result.message || 'Could not sign in. Please try again.';
      return;
    }

    localStorage.setItem('notesToken', result.token);
    localStorage.setItem('notesUsername', result.username);
    window.location.assign('/');
  } catch {
    message.textContent = 'Could not reach the server. Please try again.';
  }
});
