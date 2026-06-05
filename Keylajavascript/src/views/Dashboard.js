import { AuthService } from '../services/auth.js';
import { abrirModalEdicion } from './ModalEditar.js';

export const DashboardView = async () => {
  const currentUser = AuthService.getCurrentUser();
  
  const resReservas = await fetch('http://localhost:3005/reservations');
  let reservations = await resReservas.json();

  const resEspacios = await fetch('http://localhost:3005/spaces');
  const spaces = await resEspacios.json();

  if (currentUser.role === 'user') {
    reservations = reservations.filter(r => r.userId === currentUser.id);
  }

  const rows = reservations.map(res => {
    const isAdmin = currentUser.role === 'admin';
    const isPendiente = res.status === 'Pendiente';
    const isAprobada = res.status === 'Aprobada';

    const canEdit = isAdmin || isPendiente;
    const canCancel = (isAdmin || isPendiente || isAprobada) && res.status !== 'Cancelada' && res.status !== 'Rechazada';

    return `
      <tr class="border-b hover:bg-gray-50 transition">
        <td class="p-3 font-semibold text-gray-800">${res.spaceName}</td>
        <td class="p-3 text-sm text-gray-600">${res.date} <span class="text-xs bg-gray-100 p-1 rounded font-mono">${res.startTime} - ${res.endTime}</span></td>
        <td class="p-3 text-sm text-gray-700">${res.userName}</td>
        <td class="p-3 text-sm italic text-gray-500">${res.reason}</td>
        <td class="p-3">
          <span class="px-2 py-1 rounded-full text-xs font-bold ${
            res.status === 'Aprobada' ? 'bg-green-100 text-green-800' :
            res.status === 'Pendiente' ? 'bg-yellow-100 text-yellow-800' :
            res.status === 'Rechazada' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
          }">${res.status}</span>
        </td>
        <td class="p-3 space-x-2 text-xs">
          ${canEdit ? `<button onclick="accionAbrirEditar('${res.id}')" class="bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded hover:bg-blue-200 transition">Editar</button>` : ''}
          ${canCancel ? `<button onclick="accionCancelar('${res.id}')" class="bg-red-100 text-red-700 font-bold px-2 py-1 rounded hover:bg-red-200 transition">Cancelar</button>` : ''}
          ${isAdmin && isPendiente ? `
            <button onclick="accionCambiarEstado('${res.id}', 'Aprobada')" class="bg-slate-900 text-white font-bold px-2 py-1 rounded hover:bg-green-700 transition">Aprobar</button>
            <button onclick="accionCambiarEstado('${res.id}', 'Rechazada')" class="bg-slate-300 text-slate font-bold px-2 py-1 rounded hover:bg-orange-600 transition">Rechazar</button>
          ` : ''}
        </td>
      </tr>
    `;
  }).join('');

  const spaceOptions = spaces
    .filter(s => s.status === 'Disponible')
    .map(s => `<option value="${s.id}|${s.name}">${s.name} (${s.type} - Cap: ${s.capacity})</option>`)
    .join('');

  return `
    <nav class="bg-slate-900 text-white shadow-md px-6 py-4 flex justify-between items-center">
      <div class="flex items-center space-x-4">
        <span class="font-bold text-lg tracking-wider">🏢 CO-WORKING APP</span>
        <span class="bg-salte-700 px-2 py-1 rounded text-xs uppercase font-semibold">Rol: ${currentUser.role}</span>
      </div>
      <div class="flex items-center space-x-6">
        <span class="text-sm font-medium">Hola, <b class="text-salte-100">${currentUser.name}</b></span>
        <button id="btnLogout" class="bg-red-600 hover:bg-red-700 px-3 py-1.5 text-xs font-bold rounded shadow transition">
          Cerrar Sesión
        </button>
      </div>
    </nav>

    <div class="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-white p-6 rounded-xl shadow-md h-fit border border-gray-100">
        <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">📍 Nueva Reserva</h2>
        <form id="reservationForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Selecciona el Espacio</label>
            <select id="resSpace" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">${spaceOptions}</select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input type="date" id="resDate" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
              <input type="time" id="resStart" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
              <input type="time" id="resEnd" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Motivo de la Reserva</label>
            <textarea id="resReason" required rows="2" class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="Ej. Reunión mensual de equipo..."></textarea>
          </div>
          <div id="resError" class="text-red-600 text-xs font-semibold bg-red-50 p-2 rounded hidden"></div>
          <button type="submit" class="w-full bg-rose-950 hover:bg-rose-900 text-white font-bold py-2 rounded-lg text-sm shadow transition">Guardar Reserva</button>
        </form>
      </div>

      <div class="lg:col-span-2 bg-white p-6 rounded-xl shadow-md border border-gray-100 overflow-x-auto">
        <h2 class="text-xl font-bold text-gray-800 mb-4">📋 Listado de Reservas</h2>
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-salte-200 text-slate-700 uppercase text-xs font-bold border-b">
              <th class="p-3">Espacio</th>
              <th class="p-3">Horario</th>
              <th class="p-3">Usuario</th>
              <th class="p-3">Motivo</th>
              <th class="p-3">Estado</th>
              <th class="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length > 0 ? rows : `<tr><td colspan="6" class="p-6 text-center text-gray-400 text-sm">No tienes reservas registradas en este momento.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

DashboardView.init = () => {
  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      if (confirm('¿Seguro que deseas salir del sistema?')) {
        AuthService.logout();
      }
    });
  }

  const form = document.getElementById('reservationForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorDiv = document.getElementById('resError');
    errorDiv.classList.add('hidden');

    const user = AuthService.getCurrentUser();
    const [spaceId, spaceName] = document.getElementById('resSpace').value.split('|');
    const date = document.getElementById('resDate').value;
    const startTime = document.getElementById('resStart').value;
    const endTime = document.getElementById('resEnd').value;
    const reason = document.getElementById('resReason').value;

    const checkRes = await fetch(`http://localhost:3005/reservations?spaceId=${spaceId}&date=${date}`);
    const existingReservations = await checkRes.json();

    const hayCruce = existingReservations.some(r => {
      if (r.status === 'Cancelada' || r.status === 'Rechazada') return false;
      return (startTime >= r.startTime && startTime < r.endTime) || 
             (endTime > r.startTime && endTime <= r.endTime) ||
             (startTime <= r.startTime && endTime >= r.endTime);
    });

    if (hayCruce) {
      errorDiv.innerText = '❌ Error: El espacio ya se encuentra reservado en ese horario.';
      errorDiv.classList.remove('hidden');
      return;
    }

    const newReservation = {
      userId: user.id,
      userName: user.name,
      spaceId,
      spaceName,
      date,
      startTime,
      endTime,
      reason,
      status: "Pendiente"
    };

    await fetch('http://localhost:3005/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReservation)
    });

    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};

window.accionCancelar = async (id) => {
  if (confirm('¿Seguor que deseas cancelar esta reserva?')) {
    await fetch(`http://localhost:3005/reservations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Cancelada' })
    });
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
};

window.accionCambiarEstado = async (id, nuevoEstado) => {
  await fetch(`http://localhost:3005/reservations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nuevoEstado })
  });
  window.dispatchEvent(new HashChangeEvent('hashchange'));
};

window.accionAbrirEditar = (id) => {
  abrirModalEdicion(id);
};
