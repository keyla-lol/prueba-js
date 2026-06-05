import { AuthService } from '../services/auth.js';
import { LoginView } from '../views/Login.js';
import { DashboardView } from '../views/Dashboard.js';

const routes = {
  '#/login': { component: LoginView, public: true },
  '#/dashboard': { component: DashboardView, roles: ['admin', 'user'] }
};

export const router = async () => {
  const hash = window.location.hash || '#/login';
  const appContainer = document.getElementById('app');
  const user = AuthService.getCurrentUser();
  const route = routes[hash];
  if (!route) {
    appContainer.innerHTML = `
      <div class="flex flex-col items-center justify-center h-screen bg-gray-100">
        <h1 class="text-6xl font-bold text-red-500">404</h1>
        <p class="text-xl text-gray-700 mt-2">Página no encontrada</p>
        <a href="#/login" class="mt-4 text-indigo-600 underline">Volver al inicio</a>
      </div>
    `;
    return;
  }

  if (!route.public && !AuthService.isAuthenticated()) {
    window.location.hash = '#/login';
    return;
  }
  if (route.public && AuthService.isAuthenticated()) {
    window.location.hash = '#/dashboard';
    return;
  }

  if (route.roles && !route.roles.includes(user?.role)) {
    appContainer.innerHTML = `
      <div class="p-6 max-w-md mx-auto my-12 bg-red-100 text-red-700 rounded-lg shadow-md text-center">
        <h2 class="text-xl font-bold mb-2">🚫 Acceso Denegado</h2>
        <p>Tu rol de <b>${user?.role}</b> no tiene permisos para ver este módulo.</p>
        <button onclick="window.location.hash='#/dashboard'" class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition">Ir al Dashboard</button>
      </div>
    `;
    return;
  }
  appContainer.innerHTML = await route.component();
  if (route.component.init) {
    route.component.init();
  }
};
window.addEventListener('hashchange', router);
window.addEventListener('load', router); 

