/* // routes/auth.js
const router = require('express').Router();
const { getConnection, sql } = require('../config/db'); // Importa la conexi�n
const bcrypt = require('bcrypt'); // Librer�a para hashear contrase�as

const saltRounds = 10; // Nivel de seguridad para el hashing


router.post('/register', async (req, res) => {
    // Desestructurar los datos enviados desde register.js
    const { nombre, apellido, email, clave, rolId } = req.body;

    try {
        // 1. ENCRIPTACI�N: Hashear la clave antes de guardarla
        const hashedClave = await bcrypt.hash(clave, saltRounds);

        // 2. CONEXI�N Y CONSULTA
        const pool = await getConnection();

        // Ejecutar el INSERT con par�metros seguros para prevenir inyecci�n SQL
        await pool.request()
            .input('nombre', sql.VarChar(100), nombre)
            .input('apellido', sql.VarChar(100), apellido)
            .input('email', sql.VarChar(100), email)
            .input('clave', sql.VarChar(255), hashedClave) 
            .input('rolId', sql.Int, rolId)
            .query(`
                INSERT INTO USU_USUARIO (USU_NOMBRE, USU_APELLIDO, USU_EMAIL, USU_CLAVE, USU_ROL_ID)
                VALUES (@nombre, @apellido, @email, @clave, @rolId)
            `);

        // 3. RESPUESTA EXITOSA
        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente en AlmaBD.'
        });

    } catch (err) {
        console.error('Error en la ruta /register:', err);

        // Manejo espec�fico de error de clave �nica
        if (err.message && err.message.includes('UNIQUE KEY')) {
            return res.status(400).json({
                success: false,
                message: 'El correo electr�nico ya se encuentra registrado. Por favor, intente con otro.'
            });
        }

        // Respuesta gen�rica de error del servidor
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al intentar registrar el usuario.'
        });
    }
});

module.exports = router; */

// Archivo: routes/auth.js

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt'); // Para comparar contraseñas
const jwt = require('jsonwebtoken'); // Para crear el token
const { getConnection, sql } = require('../config/db'); // <-- Ojo: la ruta es con ../
const { protectAdmin } = require('../middleware/authMiddleware.js');
// Esta será tu "llave secreta" para firmar los tokens.
const JWT_SECRET = process.env.JWT_SECRET;
// --- RUTA DE REGISTRO (Ya deberías tenerla) ---
router.post('/register', async (req, res) => {    // ... tu código de registro ...
});


// --- RUTA DE LOGIN (¡Esta es la que necesitas!) ---
router.post('/login', async (req, res) => {
    const { email, clave } = req.body;

    // 1. Validar que los datos llegaron
    if (!email || !clave) {
        return res.status(400).json({ 
            success: false, 
            message: 'Por favor, ingrese email y contraseña.' 
        });
    }

    try {
        const pool = await getConnection();
        
        // 2. Buscar al usuario por email
        const result = await pool.request()
            .input('email', sql.VarChar, email)
            .query('SELECT * FROM USU_USUARIO WHERE USU_EMAIL = @email');

        const usuario = result.recordset[0];

        // 3. Si el usuario NO existe
        if (!usuario) {
            // Usamos un mensaje genérico por seguridad
            return res.status(401).json({ 
                success: false, 
                message: 'Credenciales incorrectas.' 
            });
        }

        // 4. Comparar la contraseña
        //    Comparamos la 'clave' (texto plano) con la 'usuario.USU_CLAVE' (hasheada)
        const esClaveCorrecta = await bcrypt.compare(clave, usuario.USU_CLAVE);

        if (!esClaveCorrecta) {
            // La contraseña no coincide
            return res.status(401).json({ 
                success: false, 
                message: 'Credenciales incorrectas.' 
            });
        }

        // 5. ¡ÉXITO! El usuario es válido. Creamos el Token JWT
        const payload = {
            id: usuario.USU_ID,
            email: usuario.USU_EMAIL,
            rol: usuario.USU_ROL_ID // <-- ¡Crítico para tu panel de admin!
        };

        // Firmamos el token con la llave secreta
        const token = jwt.sign(payload, JWT_SECRET, {
            expiresIn: '1h' // El token expira en 1 hora
        });

        // 6. Enviar el token al frontend
        res.json({
            success: true,
            message: 'Login exitoso',
            token: token // El frontend guardará esto
        });

    } catch (error) {
        console.error('Error en el login:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor.' 
        });
    }
});

// --- RUTA PROTEGIDA (Solo para Admins) ---
// Obtener todos los usuarios (Gestión de Personal)
//
//               [ EL GUARDIA ]
//                    ↓
router.get('/users', protectAdmin, async (req, res) => {
    
    // Si llegaste aquí, significa que el "guardia" (protectAdmin)
    // ya verificó que eres un Administrador.
    
    console.log(`Petición recibida de Admin ID: ${req.usuario.id}`);

    try {
        const pool = await getConnection();
        const result = await pool.request()
            .query('SELECT USU_ID, USU_NOMBRE, USU_APELLIDO, USU_EMAIL, USU_ROL_ID FROM USU_USUARIO');
        
        // ¡No enviamos las contraseñas! Solo datos seguros.
        res.json({
            success: true,
            users: result.recordset
        });

    } catch (error) {
        console.error('Error al obtener usuarios:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor.' 
        });
    }
});


router.delete('/users/:id', protectAdmin, async (req, res) => {
    
    // Obtenemos el ID del usuario a eliminar desde la URL (ej: /api/users/4)
    const userIdToDelete = req.params.id;
    
    // Obtenemos el ID del admin que está HACIENDO la petición (desde el token)
    const adminId = req.usuario.id;

    // --- Validación de Seguridad ---
    if (userIdToDelete == adminId) {
        return res.status(400).json({
            success: false,
            message: 'Acción denegada: No puedes eliminar tu propia cuenta de administrador.'
        });
    }

    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('id', sql.Int, userIdToDelete)
            .query('DELETE FROM USU_USUARIO WHERE USU_ID = @id');
        
        // 'result.rowsAffected' nos dice cuántas filas se borraron
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado. No se pudo eliminar.'
            });
        }

        res.json({
            success: true,
            message: 'Usuario eliminado exitosamente'
        });

    } catch (error) {
        console.error('Error al eliminar usuario:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor.' 
        });
    }
});

// ... (justo después de tu ruta DELETE /users/:id)

// --- RUTA PROTEGIDA (Solo para Admins) ---
// Obtener todas las citas (Perfil Doctor/Recepcionista)
//
//               [ EL GUARDIA ]
//                    ↓
router.get('/citas', protectAdmin, async (req, res) => {
    
    console.log(`Petición de citas recibida de Admin ID: ${req.usuario.id}`);

    try {
        const pool = await getConnection();
        
        // Esta es una consulta más avanzada que une 3 tablas
        // para obtener los nombres en lugar de solo los IDs.
        const result = await pool.request()
            .query(`
                SELECT 
                    CIT_ID,
                    CIT_FECHA_HORA,
                    CIT_MOTIVO,
                    (cli.CLI_NOMBRE + ' ' + cli.CLI_APELLIDO) AS NombreCliente,
                    (doc.USU_NOMBRE + ' ' + doc.USU_APELLIDO) AS NombreDoctor,
                    CIT_EST_ID
                FROM 
                    CIT_CITA
                INNER JOIN 
                    CLI_CLIENTE cli ON CIT_CITA.CIT_CLI_ID = cli.CLI_ID
                INNER JOIN 
                    USU_USUARIO doc ON CIT_CITA.CIT_USU_ID = doc.USU_ID
                ORDER BY 
                    CIT_FECHA_HORA DESC
            `);
        
        res.json({
            success: true,
            citas: result.recordset
        });

    } catch (error) {
        console.error('Error al obtener citas:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor.' 
        });
    }
});


module.exports = router;