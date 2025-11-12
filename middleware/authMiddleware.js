// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

// Esta es nuestra función "guardia"
const protectAdmin = (req, res, next) => {
    let token;

    // 1. Revisar si el token viene en la cabecera 'Authorization'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // 2. Obtener el token (ej: "Bearer eyJhbGci...")
            token = req.headers.authorization.split(' ')[1];

            // 3. Verificar el token con la llave secreta
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 4. ¡LA PARTE CLAVE! Revisar si el rol es de Admin
            if (decoded.rol !== 1) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Acceso denegado. No tienes permisos de administrador.' 
                });
            }

            // 5. El usuario es Admin. Adjuntamos sus datos al request
            //    (para que la ruta sepa quién hizo la petición)
            req.usuario = decoded; 
            next(); // ¡Deja pasar al usuario!

        } catch (error) {
            console.error('Error de token:', error.message);
            res.status(401).json({ 
                success: false, 
                message: 'Token no válido o expirado.' 
            });
        }
    }

    // Si no hay token en la cabecera
    if (!token) {
        res.status(401).json({ 
            success: false, 
            message: 'Acceso denegado. No se proporcionó un token.' 
        });
    }
};

module.exports = { protectAdmin };