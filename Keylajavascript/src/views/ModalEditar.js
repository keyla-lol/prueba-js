export const abrirModalEdicion = async (id) => {
  const response = await fetch(`http://localhost:3005/reservations/${id}`);
  const res = await response.json();

  const modalHTML = `
    <div id="editModal" class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-xl shadow-xl w-full max-w-md mx-4">
        <h3 class="text-lg font-bold text-gray-800 mb-4">✏️ Editar Reserva</h3>
        <form id="editForm" class="space-y-4">
          <input type="hidden" id="editId" value="${res.id}">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input type="date" id="editDate" value="${res.date}" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
              <input type="time" id="editStart" value="${res.startTime}" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
              <input type="time" id="editEnd" value="${res.endTime}" required class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Motivo del Cambio</label>
            <textarea id="editReason" required rows="2" class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">${res.reason}</textarea>
          </div>
          <div id="editError" class="text-red-600 text-xs font-semibold bg-red-50 p-2 rounded hidden"></div>
          <div class="flex justify-end space-x-2 pt-2">
            <button type="button" id="btnCerrarModal" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition">Cancelar</button>
            <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition">Guardar Cambios</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  document.getElementById('btnCerrarModal').addEventListener('click', () => {
    document.getElementById('editModal').remove();
  });
  const editForm = document.getElementById('editForm');
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorDiv = document.getElementById('editError');
    errorDiv.classList.add('hidden');

    const editId = document.getElementById('editId').value;
    const date = document.getElementById('editDate').value;
    const startTime = document.getElementById('editStart').value;
    const endTime = document.getElementById('editEnd').value;
    const reason = document.getElementById('editReason').value;

    const checkRes = await fetch(`http://localhost:3005/reservations?spaceId=${res.spaceId}&date=${date}`);
    const existing = await checkRes.json();

    const hayCruce = existing.some(r => {
      if (r.id === editId || r.status === 'Cancelada' || r.status === 'Rechazada') return false;
      return (startTime >= r.startTime && startTime < r.endTime) || 
             (endTime > r.startTime && endTime <= r.endTime) ||
             (startTime <= r.startTime && endTime >= r.endTime);
    });

    if (hayCruce) {
      errorDiv.innerText = '❌ Error: Ya existe otra reserva activa para este espacio en ese horario.';
      errorDiv.classList.remove('hidden');
      return;
    }

    await fetch(`http://localhost:3005/reservations/${editId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, startTime, endTime, reason })
    });

    document.getElementById('editModal').remove();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};
