document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const alertTarget = document.getElementById('authAlert');

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      window.ui.clearAlert(alertTarget);

      const body = {
        email: loginForm.email.value,
        password: loginForm.password.value
      };

      try {
        const response = await window.api.post('/auth/login', body);
        window.authStore.setSession(response.data);
        window.location.href = '/';
      } catch (error) {
        window.ui.renderAlert(alertTarget, error.message);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      window.ui.clearAlert(alertTarget);

      const body = {
        nombre: registerForm.nombre.value,
        apellido: registerForm.apellido.value,
        email: registerForm.email.value,
        password: registerForm.password.value
      };

      try {
        const response = await window.api.post('/auth/register', body);
        const verification = response.data.verification;
        const verificationMessage = verification
          ? ` Token de prueba: <code>${verification.token}</code>`
          : '';
        window.ui.renderAlert(alertTarget, `${response.message}.${verificationMessage}`, 'success');
        registerForm.reset();
      } catch (error) {
        const details = error.payload?.errors?.map((item) => item.message).join(' ') || error.message;
        window.ui.renderAlert(alertTarget, details);
      }
    });
  }
});
