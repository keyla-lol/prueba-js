import { AuthService } from '../services/auth.js';

export const LoginView = async () => {
  return `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Inicia sesión en la Plataforma</h2>
          <p class="mt-2 text-center text-sm text-gray-600">Gestión de Espacios Compartidos</p>
        </div>
        <form id="loginForm" class="mt-8 space-y-6">
          <div class="rounded-md shadow-sm -space-y-px">
            <div class="mb-2">
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
              <input id="email" name="email" type="email" required class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="admin@empresa.com o user1@empresa.com">
            </div>
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input id="password" name="password" type="password" required class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="admin123 o user123">
            </div>
          </div>

          <div id="loginError" class="text-red-500 text-sm hidden text-center font-medium bg-red-50 p-2 rounded"></div>

          <div>
            <button type="submit" class="group relative block w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition">
              Ingresar de forma segura
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
};

LoginView.init = () => {
  const form = document.getElementById('loginForm');
  const errorDiv = document.getElementById('loginError');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.classList.add('hidden');

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      await AuthService.login(email, password);
      window.location.hash = '#/dashboard';
    } catch (error) {
      errorDiv.innerText = error.message;
      errorDiv.classList.remove('hidden');
    }
  });
};
