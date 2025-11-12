
const express = require('express');
const cors = require('cors'); // <--- 1. AÑADE ESTA LÍNEA
const dotenv = require('dotenv');
const path = require('path');
const { getConnection } = require('./config/db'); // M�dulo de conexi�n a AlmaBD

// Cargar variables de entorno desde .env (claves de BD, puerto, etc.)
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// ------------------- MIDDLEWARE -------------------
app.use(cors()); // <--- 2. AÑADE ESTA LÍNEA AQUÍ
// 1. Middleware para parsear JSON
app.use(express.json());

// 2. Middleware para servir archivos est�ticos
// Esto permite que el navegador cargue tu login.html, register.html y styles.css
app.use(express.static(path.join(__dirname, 'frontend')));

// ------------------- CONEXI�N A LA BD -------------------

// Intenta conectar a la base de datos al inicio
getConnection()
    .then(() => console.log('Servidor listo para manejar peticiones de base de datos.'))
    .catch((err) => {
        console.error('Error FATAL al conectar la BD. Cerrando el servidor:', err.message);
        // Si la BD no conecta, generalmente el servidor no deber�a iniciar
        process.exit(1);
    });


// ------------------- RUTAS DE LA API -------------------

// Conectar las rutas de autenticaci�n (Registro/Login)
const authRoutes = require('./routes/auth');
app.use('/api', authRoutes);


// ------------------- INICIO DEL SERVIDOR -------------------

// Ruta ra�z: redirige o sirve el login.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'login.html'));
});


app.listen(port, () => {
    console.log(`Servidor Alma DermoEstetica corriendo en http://localhost:${port}`);
    console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
});