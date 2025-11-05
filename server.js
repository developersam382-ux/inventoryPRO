// ===== INVENTORYPRO - SERVER =====
// Sistema de Gestión de Inventarios
// Universidad Tecnológica de San Juan del Río

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');

// Inicializar Express
const app = express();

// ===== CONFIGURACIÓN =====
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// ===== MIDDLEWARES =====
// Parser de JSON y URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ===== CONFIGURACIÓN DE SESIONES =====
app.use(session({
    secret: process.env.SESSION_SECRET || 'inventorypro-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: MONGO_URI,
        touchAfter: 24 * 3600
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'
    }
}));

// Middleware para pasar datos de sesión a todas las vistas
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    res.locals.mensaje = req.session.mensaje || null;
    res.locals.error = req.session.error || null;
    
    delete req.session.mensaje;
    delete req.session.error;
    
    next();
});

// ===== CONEXIÓN A MONGODB =====
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ Conectado a MongoDB Atlas');
        console.log(`📊 Base de datos: ${mongoose.connection.name}`);
    })
    .catch(err => {
        console.error('❌ Error al conectar a MongoDB:', err.message);
        process.exit(1);
    });

// ===== IMPORTAR RUTAS =====
const authRoutes = require('./routes/auth');
const sistemaRoutes = require('./routes/sistema');

// ===== RUTAS PÚBLICAS =====
app.get('/', (req, res) => {
    res.render('index', {
        titulo: 'InventoryPro - Sistema de Gestión de Inventarios'
    });
});

app.get('/quienes-somos', (req, res) => {
    res.render('quienes-somos', {
        titulo: 'Quiénes Somos - InventoryPro'
    });
});

// ===== RUTAS DE AUTENTICACIÓN =====
app.use('/', authRoutes);

// ===== RUTAS DEL SISTEMA (Protegidas) =====
app.use('/sistema', sistemaRoutes);

// ===== RUTA 404 =====
app.use((req, res) => {
    res.status(404).render('error', {
        titulo: 'Página no encontrada',
        mensaje: 'La página que buscas no existe',
        codigo: 404
    });
});

// ===== MANEJO DE ERRORES =====
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.stack);
    res.status(500).render('error', {
        titulo: 'Error del servidor',
        mensaje: 'Ocurrió un error en el servidor. Por favor, intenta más tarde.',
        codigo: 500
    });
});

// ===== INICIAR SERVIDOR =====
app.listen(PORT, () => {
    console.log('╔══════════════════════════════════════╗');
    console.log('║      🚀 INVENTORYPRO INICIADO       ║');
    console.log('╚══════════════════════════════════════╝');
    console.log(`📍 Servidor: http://localhost:${PORT}`);
    console.log(`⏰ Fecha: ${new Date().toLocaleString('es-MX')}`);
    console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log('════════════════════════════════════════');
});

// ===== MANEJO DE CIERRE GRACEFUL =====
process.on('SIGINT', async () => {
    console.log('\n⚠️  Cerrando servidor...');
    await mongoose.connection.close();
    console.log('✅ Conexión a MongoDB cerrada');
    process.exit(0);
});