/* document.addEventListener('DOMContentLoaded', function () {

    function displayError(inputElement, message) {
        const errorElement = document.createElement('p');
        errorElement.className = 'error-message';
        errorElement.textContent = message;

        inputElement.parentNode.insertBefore(errorElement, inputElement.nextSibling);
        inputElement.classList.add('input-error');
    }

    function clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // --- Lógica Principal del Formulario y Elementos ---

    const loginForm = document.getElementById('formulario-login');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    // 1. Obtener el nuevo elemento: el checkbox
    const togglePasswordCheckbox = document.getElementById('mostrar-pass');

    // passwordInput ya está definido arriba: const passwordInput = document.getElementById('password');
    
    

    // 2. Escuchar el evento de envío del formulario (Validación)
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            // Detener el envío por defecto para que JavaScript controle la validación
            event.preventDefault();

            clearErrors();
            let isValid = true;
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            // A. Validar Correo Electrónico
            if (email == '') {
                displayError(emailInput, 'El correo electrónico es obligatorio.');
                isValid = false;
            } else if (!isValidEmail(email)) {
                displayError(emailInput, 'El formato del correo electrónico no es válido.');
                isValid = false;
            }

            // B. Validar Contraseña (Longitud)
            if (password == '') {
                displayError(passwordInput, 'La contraseña es obligatoria.');
                isValid = false;
            } else if (password.length < 6) {
                displayError(passwordInput, 'La contraseña debe tener al menos 6 caracteres.');
                isValid = false;
            }

            // 4. Envío al Backend
            if (isValid) {
                document.getElementById('btn-acceder').disabled = true;

                console.log('Validación local OK. Listo para enviar al Backend:', { email, password });

            }
        });
    }
}); */

document.addEventListener('DOMContentLoaded', function () {

    function displayError(inputElement, message) {
        // Primero, limpia errores viejos de este input
        clearErrors(inputElement); 
        
        const errorElement = document.createElement('p');
        errorElement.className = 'error-message';
        errorElement.textContent = message;

        inputElement.parentNode.insertBefore(errorElement, inputElement.nextSibling);
        inputElement.classList.add('input-error');
    }

    function clearErrors(inputElement = null) {
        if (inputElement) {
            // Limpia solo el error de un input específico
            const errorMsg = inputElement.parentNode.querySelector('.error-message');
            if (errorMsg) errorMsg.remove();
            inputElement.classList.remove('input-error');
        } else {
            // Limpia todos los errores del formulario
            document.querySelectorAll('.error-message').forEach(el => el.remove());
            document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        }
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // --- Lógica Principal del Formulario y Elementos ---

    const loginForm = document.getElementById('formulario-login');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    // 2. Escuchar el evento de envío del formulario (Validación)
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            // Detener el envío por defecto
            event.preventDefault();

            clearErrors(); // Limpia todos los errores al enviar
            let isValid = true;
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim(); // Tu HTML usa 'password'

            // A. Validar Correo Electrónico
            if (email == '') {
                displayError(emailInput, 'El correo electrónico es obligatorio.');
                isValid = false;
            } else if (!isValidEmail(email)) {
                displayError(emailInput, 'El formato del correo no es válido.');
                isValid = false;
            }

            // B. Validar Contraseña
            if (password == '') {
                displayError(passwordInput, 'La contraseña es obligatoria.');
                isValid = false;
            } else if (password.length < 6) {
                // Esta validación debe coincidir con la de tu backend
                displayError(passwordInput, 'La contraseña debe tener al menos 6 caracteres.');
                isValid = false;
            }

            // 4. Envío al Backend
            if (isValid) {
                const loginButton = document.getElementById('btn-acceder');
                loginButton.disabled = true;
                loginButton.textContent = 'Accediendo...'; // Feedback visual

                // Preparamos los datos para enviar al backend
                const data = {
                    email: email,
                    clave: password // Tu backend espera 'clave'
                };

                // <--- INICIO DEL CÓDIGO AÑADIDO ---
                fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                })
                .then(response => {
                    // Si la respuesta no es OK (ej: 401, 404), la tratamos como error
                    if (!response.ok) {
                        return response.json().then(err => Promise.reject(err));
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        // ¡LOGIN EXITOSO!
                        // 1. Guardamos el token en el almacenamiento local del navegador
                        localStorage.setItem('token', data.token);

                        // 2. Decodificamos el token para saber el ROL
                        // (Esto es seguro, el payload es público, la firma no)
                        const payload = JSON.parse(atob(data.token.split('.')[1]));
                        
                        // 3. Redirigimos según el ROL (basado en tu mapa mental y DB)
                        if (payload.rol === 1) { // ROL 1 = Administrador
                            alert('¡Bienvenido Administrador!');
                            // Redirige al panel de administrador
                            window.location.href = 'admin.html'; 
                        } else if (payload.rol === 2) { // ROL 2 = Usuario (o Doctor, etc.)
                            alert('Login exitoso.');
                            // Redirige al panel de usuario
                            window.location.href = 'usuario.html';
                        } else {
                            alert('Rol de usuario no reconocido.');
                        }

                    } else {
                        // El servidor devolvió un error (ej: contraseña incorrecta)
                        displayError(passwordInput, data.message || 'Error en las credenciales.');
                    }
                })
                .catch(error => {
                    // Error de red o error del servidor (ej: 401, 404, 500)
                    console.error('Error en el login:', error);
                    const errorMessage = error.message || 'Error de conexión con el servidor. Revisa si "npm start" está corriendo.';
                    // Mostramos el error en el formulario
                    displayError(loginForm.querySelector('button[type="submit"]'), errorMessage);
                })
                .finally(() => {
                    // Esto se ejecuta siempre, haya éxito o error
                    loginButton.disabled = false;
                    loginButton.textContent = 'Acceder';
                });
                // <--- FIN DEL CÓDIGO AÑADIDO ---
            }
        });
    }
});