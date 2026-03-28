window.authStore = (function createAuthStore() {
  function setSession(data) {
    window.localStorage.setItem('authToken', data.token);
    window.localStorage.setItem('authUser', JSON.stringify(data.user));
  }

  function getUser() {
    const raw = window.localStorage.getItem('authUser');

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function logout() {
    window.localStorage.removeItem('authToken');
    window.localStorage.removeItem('authUser');
  }

  return {
    setSession,
    getUser,
    isAuthenticated() {
      return Boolean(window.localStorage.getItem('authToken'));
    },
    logout
  };
})();
