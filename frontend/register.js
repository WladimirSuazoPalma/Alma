/*  document.addEventListener('DOMContentLoaded', function () {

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

    // --- L�gica Principal del Formulario ---
    const registerForm = document.getElementById('formulario-registro');

    // Obtener inputs del HTML
    const nombreInput = document.getElementById('nombre');
    const apellidoInput = document.getElementById('apellido');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rolInput = document.getElementById('rol');

    if (!registerForm) return;

    registerForm.addEventListener('submit', function (event) {
        event.preventDefault();
        clearErrors();

        let isValid = true;
        const nombre = nombreInput.value.trim();
        const apellido = apellidoInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const rolId = rolInput.value;

        // --- 1. Validaci�n Frontend ---

        // A. Validar Nombre y Apellido
        if (nombre === '') { displayError(nombreInput, 'El nombre es obligatorio.'); isValid = false; }
        if (apellido === '') { displayError(apellidoInput, 'El apellido es obligatorio.'); isValid = false; }

        // B. Validar Email
        if (email === '' || !isValidEmail(email)) {
            displayError(emailInput, 'Formato de correo incorrecto o campo vac�o.'); isValid = false;
        }

        // C. Validar Contrase�a (M�nimo 6 caracteres, CR�TICO para el hash)
        if (password === '') {
            displayError(passwordInput, 'La contrase�a es obligatoria.'); isValid = false;
        } else if (password.length < 6) {
            displayError(passwordInput, 'La clave debe tener al menos 6 caracteres.'); isValid = false;
        }

        // D. Validar Selecci�n de Rol
        if (rolId === '') { displayError(rolInput, 'Debe seleccionar un rol para el usuario.'); isValid = false; }


        // --- 2. Env�o al Backend si la validaci�n es OK ---
        if (isValid) {
            document.getElementById('btn-registrar').disabled = true;

            const data = {
                nombre,
                apellido,
                email,
                clave: password,
                rolId: parseInt(rolId) // ROL_ID debe ser enviado como n�mero
            };

            fetch('http://localhost:3000/api/register', { // <--- ¡AQUÍ ESTÁ EL CAMBIO!
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert('Registro exitoso! Ya puede iniciar sesi�n.');
                        window.location.href = 'login.html'; // Redirigir
                    } else {
                        alert('Fallo en el registro: ' + (data.message || 'Error desconocido.'));
                    }
                })
                .catch(error => {
                    console.error('Error de red o servidor:', error);
                    alert('Ocurri� un error de conexi�n con el servidor. Aseg�rese de que Node.js est� corriendo (npm start).');
                })
                .finally(() => {
                    document.getElementById('btn-registrar').disabled = false;
                });
        }
    });
});  */

document.addEventListener('DOMContentLoaded', function () {

    function displayError(inputElement, message) {
        // Limpia errores viejos de este input
        clearErrors(inputElement); 

        const errorElement = document.createElement('p');
        errorElement.className = 'error-message';
        errorElement.textContent = message;

        inputElement.parentNode.insertBefore(errorElement, inputElement.nextSibling);
        inputElement.classList.add('input-error');
    }

    function clearErrors(inputElement = null) {
        if (inputElement) {
            const errorMsg = inputElement.parentNode.querySelector('.error-message');
            if (errorMsg) errorMsg.remove();
            inputElement.classList.remove('input-error');
        } else {
            document.querySelectorAll('.error-message').forEach(el => el.remove());
            document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        }
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // --- Lógica Principal del Formulario ---
    const registerForm = document.getElementById('formulario-registro');

    // Obtener inputs del HTML
    const nombreInput = document.getElementById('nombre');
    const apellidoInput = document.getElementById('apellido');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const rolInput = document.getElementById('rol');

    if (!registerForm) return;

    registerForm.addEventListener('submit', function (event) {
        event.preventDefault();
        clearErrors();

        let isValid = true;
        const nombre = nombreInput.value.trim();
        const apellido = apellidoInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const rolId = rolInput.value;

        // --- 1. Validación Frontend ---
        if (nombre === '') { displayError(nombreInput, 'El nombre es obligatorio.'); isValid = false; }
        if (apellido === '') { displayError(apellidoInput, 'El apellido es obligatorio.'); isValid = false; }

        if (email === '' || !isValidEmail(email)) {
            displayError(emailInput, 'Formato de correo incorrecto o campo vacío.'); isValid = false;
        }

        if (password === '') {
            displayError(passwordInput, 'La contraseña es obligatoria.'); isValid = false;
        } else if (password.length < 6) {
            displayError(passwordInput, 'La clave debe tener al menos 6 caracteres.'); isValid = false;
        }

        if (rolId === '') { displayError(rolInput, 'Debe seleccionar un rol para el usuario.'); isValid = false; }

        // --- 2. Envío al Backend si la validación es OK ---
        if (isValid) {
            const registerButton = document.getElementById('btn-registrar');
            registerButton.disabled = true;
            registerButton.textContent = 'Registrando...';

            const data = {
                nombre,
                apellido,
                email,
                clave: password,
                rolId: parseInt(rolId) // ROL_ID debe ser enviado como número
            };

            // <--- INICIO DEL CÓDIGO ACTUALIZADO ---
            fetch('http://localhost:3000/api/register', { // ¡URL CORREGIDA!
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => Promise.reject(err));
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    alert('¡Registro exitoso! Ya puede iniciar sesión.');
                    window.location.href = 'login.html'; // Redirigir
                } else {
                    // Muestra el error del servidor (ej: email ya existe)
                    displayError(emailInput, data.message || 'Error desconocido.');
                }
            })
            .catch(error => {
                console.error('Error de red o servidor:', error);
                const errorMessage = error.message || 'Error de conexión con el servidor. Revisa si "npm start" está corriendo.';
                // Muestra el error debajo del botón
                displayError(registerButton, errorMessage);
            })
            .finally(() => {
                registerButton.disabled = false;
                registerButton.textContent = 'Registrar Usuario';
            });
            // <--- FIN DEL CÓDIGO ACTUALIZADO ---
        }
    });
});