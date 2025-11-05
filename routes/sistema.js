// ===== RUTAS DEL SISTEMA (PROTEGIDAS) =====
const express = require('express');
const router = express.Router();
const { verificarAutenticacion, verificarRol } = require('../middleware/auth');

// Aplicar middleware de autenticación a todas las rutas
router.use(verificarAutenticacion);

// ===== GET /sistema - Dashboard principal =====
router.get('/', async (req, res) => {
    try {
        const usuario = req.session.usuario;

        // Datos simulados para el dashboard (después conectarás con modelos reales)
        const stats = {
            totalProductos: 1247,
            entradasMes: 342,
            salidasMes: 289,
            valorInventario: 2458900
        };

        const alertasStockBajo = [
            { nombre: 'Laptop HP 15-DY', sku: 'LAP-001', stock: 3, minimo: 10 },
            { nombre: 'Mouse Logitech MX', sku: 'ACC-045', stock: 5, minimo: 15 },
            { nombre: 'Monitor Samsung 24"', sku: 'MON-023', stock: 2, minimo: 8 }
        ];

        res.render('sistema', {
            usuario,
            stats,
            alertasStockBajo,
            paginaActual: 'dashboard'
        });

    } catch (error) {
        console.error('Error en dashboard:', error);
        res.status(500).send('Error al cargar el dashboard');
    }
});

// ===== GET /sistema/productos - Gestión de productos =====
router.get('/productos', async (req, res) => {
    try {
        const usuario = req.session.usuario;

        // Productos de ejemplo (después conectarás con MongoDB)
        const productos = [
            {
                _id: '1',
                nombre: 'Laptop HP 15-DY',
                sku: 'LAP-001',
                categoria: 'Electrónica',
                precio: 12999,
                stock: 3,
                stockMinimo: 10,
                estado: 'bajo'
            },
            {
                _id: '2',
                nombre: 'Mouse Logitech MX Master',
                sku: 'ACC-045',
                categoria: 'Accesorios',
                precio: 1299,
                stock: 5,
                stockMinimo: 15,
                estado: 'bajo'
            },
            {
                _id: '3',
                nombre: 'Teclado Mecánico Corsair',
                sku: 'ACC-078',
                categoria: 'Accesorios',
                precio: 2499,
                stock: 25,
                stockMinimo: 10,
                estado: 'normal'
            }
        ];

        res.render('productos', {
            usuario,
            productos,
            paginaActual: 'productos'
        });

    } catch (error) {
        console.error('Error en productos:', error);
        res.status(500).send('Error al cargar productos');
    }
});

// ===== GET /sistema/movimientos - Registro de entradas/salidas =====
router.get('/movimientos', verificarRol('operador', 'supervisor', 'gerente'), async (req, res) => {
    try {
        const usuario = req.session.usuario;

        // Movimientos de ejemplo
        const movimientos = [
            {
                tipo: 'entrada',
                producto: 'Laptop HP 15-DY',
                cantidad: 15,
                fecha: new Date('2025-11-03'),
                usuario: 'Juan Pérez'
            },
            {
                tipo: 'salida',
                producto: 'Mouse Logitech MX',
                cantidad: 10,
                fecha: new Date('2025-11-03'),
                usuario: 'María García'
            }
        ];

        res.render('movimientos', {
            usuario,
            movimientos,
            paginaActual: 'movimientos'
        });

    } catch (error) {
        console.error('Error en movimientos:', error);
        res.status(500).send('Error al cargar movimientos');
    }
});

// ===== GET /sistema/reportes - Generación de reportes =====
router.get('/reportes', verificarRol('supervisor', 'gerente', 'contador'), async (req, res) => {
    try {
        const usuario = req.session.usuario;

        res.render('reportes', {
            usuario,
            paginaActual: 'reportes'
        });

    } catch (error) {
        console.error('Error en reportes:', error);
        res.status(500).send('Error al cargar reportes');
    }
});

// ===== GET /sistema/usuarios - Gestión de usuarios (solo gerentes) =====
router.get('/usuarios', verificarRol('gerente'), async (req, res) => {
    try {
        const usuario = req.session.usuario;

        res.render('usuarios', {
            usuario,
            paginaActual: 'usuarios'
        });

    } catch (error) {
        console.error('Error en usuarios:', error);
        res.status(500).send('Error al cargar usuarios');
    }
});

// ===== GET /sistema/configuracion - Configuración del sistema =====
router.get('/configuracion', async (req, res) => {
    try {
        const usuario = req.session.usuario;

        res.render('configuracion', {
            usuario,
            paginaActual: 'configuracion'
        });

    } catch (error) {
        console.error('Error en configuración:', error);
        res.status(500).send('Error al cargar configuración');
    }
});

module.exports = router;