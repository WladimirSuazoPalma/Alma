/* // config/db.js
const sql = require('mssql');
const dotenv = require('dotenv');

dotenv.config();

// Objeto de configuración de conexión usando variables de entorno
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_HOST, // Por lo general 'localhost' o la IP
    database: process.env.DB_NAME, // AlmaBD
    options: {
        // Configuraciones necesarias para SQL Server en Node.js
        // trustedConnection: true, // Usar autenticación de Windows (si aplica)
        encrypt: false, // Desactivar si no usas SSL/TLS (común en desarrollo local)
        trustServerCertificate: true, // Permite certificados auto-firmados en desarrollo
    }
};

/**
 * Establece una nueva conexión y devuelve el pool.
 
async function getConnection() {
    try {
        // Cerramos cualquier conexión anterior para evitar fugas (importante en Express)
        await sql.close();

        const pool = await sql.connect(config);
        console.log('Conexión exitosa a AlmaBD.');
        return pool;
    } catch (err) {
        console.error('Error al conectar con la base de datos AlmaBD:', err.message);
        // Lanzamos el error para que server.js lo maneje
        throw err;
    }
}

// Exportamos la función de conexión y el objeto 'sql' para que otros módulos lo usen
module.exports = {
    getConnection, // 👈 CRÍTICO: Esto resuelve el error "getConnection is not a function"
    sql // Se usa para definir tipos de datos en las consultas (ej: sql.VarChar)
}; */

// config/db.js
const sql = require('mssql');
const dotenv = require('dotenv');

dotenv.config();

// Objeto de configuración de conexión
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_HOST, 
    database: process.env.DB_NAME, 
    options: {
        trustedConnection: false,
        encrypt: false, 
        trustServerCertificate: true, 
    }
};

// --- EL CAMBIO IMPORTANTE ESTÁ AQUÍ ---

// 1. Creamos el pool de conexión UNA SOLA VEZ y lo guardamos.
//    Esto es una Promesa que se resolverá cuando la conexión esté lista.
const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Conexión exitosa a AlmaBD (Pool global creado).');
        return pool;
    })
    .catch(err => {
        console.error('Error FATAL al conectar la BD:', err);
        // Si la BD no conecta, cerramos el proceso de Node
        process.exit(1); 
    });

// 2. Exportamos los módulos
module.exports = {
    sql, // Exportamos 'sql' para usar tipos de datos (sql.VarChar, etc.)
    
    // Exportamos una función que DEVUELVE LA PROMESA DEL POOL.
    // Tus archivos 'auth.js' (login y register) no necesitan cambiar.
    // Simplemente harán 'await getConnection()' y obtendrán el pool ya conectado.
    getConnection: async () => poolPromise
};