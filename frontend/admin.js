// Archivo: frontend/admin.js

// --- 1. PROTECCIÓN DE RUTA (Auth Check) ---
(function checkAdminAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Acceso denegado. No has iniciado sesión.');
        window.location.href = 'login.html';
        return;
    }
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp && (payload.exp * 1000 < Date.now())) {
            throw new Error('Tu sesión ha expirado.');
        }
        if (payload.rol !== 1) {
            throw new Error('No tienes permisos de administrador.');
        }
        console.log('Acceso de Administrador verificado.');
    } catch (error) {
        console.error('Error de autenticación:', error.message);
        localStorage.removeItem('token');
        alert('Error de autenticación: ' + error.message);
        window.location.href = 'login.html';
    }
})();

// --- 2. LÓGICA DE LA PÁGINA ---
document.addEventListener('DOMContentLoaded', function() {
    
    // Lógica para el botón de Cerrar Sesión
    const logoutButton = document.getElementById('btn-logout');
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('token');
            alert('Has cerrado sesión exitosamente.');
            window.location.href = 'login.html';
        });
    }

    // --- LÓGICA DE LISTA DE USUARIOS ---
    const userListContainer = document.getElementById('user-list-container');

    /**
     * Función para "pintar" la lista de usuarios en el HTML
     */
    function renderUsersList(users) {
        const container = userListContainer;
        
        if (!users || users.length === 0) {
            container.innerHTML = '<p>No se encontraron usuarios registrados.</p>';
            return;
        }

        // Crear una tabla HTML
        let tableHTML = '<table>';
        // <-- Añadimos la columna "Acciones"
        tableHTML += '<thead><tr><th>ID</th><th>Nombre</th><th>Apellido</th><th>Email</th><th>Rol ID</th><th>Acciones</th></tr></thead>';
        tableHTML += '<tbody>';

        // Añadir una fila por cada usuario
        for (const user of users) {
            tableHTML += `
                <tr>
                    <td>${user.USU_ID}</td>
                    <td>${user.USU_NOMBRE}</td>
                    <td>${user.USU_APELLIDO}</td>
                    <td>${user.USU_EMAIL}</td>
                    <td>${user.USU_ROL_ID}</td>
                    <td>
                        <button class="btn-eliminar" data-id="${user.USU_ID}">Eliminar</button>
                    </td>
                </tr>
            `;
        }

        tableHTML += '</tbody></table>';
        container.innerHTML = tableHTML;
    }

    /**
     * Función para buscar los datos de usuarios en el backend
     */
    async function fetchUsersList() {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'No se pudo cargar la lista');
            }
            const data = await response.json();
            if (data.success) {
                renderUsersList(data.users);
            }
        } catch (error) {
            console.error('Error al cargar usuarios:', error.message);
            userListContainer.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
        }
    }

    // --- ▼▼▼ NUEVO CÓDIGO PARA ELIMINAR USUARIOS ▼▼▼ ---

    /**
     * Función para llamar al backend y eliminar un usuario
     */
    async function deleteUser(userId) {
        // Pedimos confirmación antes de borrar
        const isConfirmed = confirm(`¿Estás seguro de que deseas eliminar al usuario con ID ${userId}? Esta acción no se puede deshacer.`);
        
        if (!isConfirmed) {
            return; // El usuario canceló
        }

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:3000/api/users/${userId}`, { // <-- Ruta dinámica
                method: 'DELETE', // <-- Método DELETE
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'No se pudo eliminar al usuario.');
            }

            // ¡Éxito!
            alert(data.message);
            fetchUsersList(); // <-- Recargamos la lista de usuarios para que desaparezca

        } catch (error) {
            console.error('Error al eliminar usuario:', error.message);
            alert(`Error: ${error.message}`);
        }
    }

    // Añadimos UN solo "escuchador" al contenedor de la lista
    // Esto se llama "Delegación de Eventos"
    userListContainer.addEventListener('click', function(event) {
        // Revisamos si el clic fue en un botón con la clase 'btn-eliminar'
        if (event.target && event.target.classList.contains('btn-eliminar')) {
            const userId = event.target.getAttribute('data-id'); // Obtenemos el ID
            deleteUser(userId);
        }
    });

    // --- Llamamos a la función para que se cargue la lista ---
    fetchUsersList();
});