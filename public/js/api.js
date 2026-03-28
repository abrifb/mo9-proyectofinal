window.api = (function createApiClient() {
  const BASE_URL = '/api/v1';

  function getToken() {
    return window.localStorage.getItem('authToken');
  }

  async function request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = getToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = payload.message || 'Ocurrio un error inesperado.';
      const error = new Error(message);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  return {
    get(path) {
      return request(path);
    },
    post(path, body) {
      return request(path, {
        method: 'POST',
        body: JSON.stringify(body || {})
      });
    },
    patch(path, body) {
      return request(path, {
        method: 'PATCH',
        body: JSON.stringify(body || {})
      });
    },
    delete(path) {
      return request(path, {
        method: 'DELETE'
      });
    }
  };
})();
