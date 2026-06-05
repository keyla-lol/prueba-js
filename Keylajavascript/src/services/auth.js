const API_URL = 'http://localhost:3005';
export const AuthService = {
  async login(username, password) {
    const response = await fetch(`${API_URL}/users?username=${username}&password=${password}`);
    const users = await response.json();

    if (users.length === 0) {
      throw new Error('Correo o contraseña incorrectos.');
    }

    const user = users[0];
    const sessionData = { id: user.id, username: user.username, role: user.role, name: user.name };
    localStorage.setItem('session_user', JSON.stringify(sessionData));
    
    return sessionData;
  },
  logout() {
    localStorage.removeItem('session_user');
    window.location.hash = '#/login';
  },
  getCurrentUser() {
    return JSON.parse(localStorage.getItem('session_user')) || null;
  },
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }
};

