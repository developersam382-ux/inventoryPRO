// ===== RUTAS DE AUTENTICACIÓN =====
const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const { redirigirSiAutenticado } = require('../middleware/auth');

// ===== GET /login - Mostrar formulario de login =====
router.get('/login', redirigirSiAutenticado, (req, res) => {
    res.render('login', {
        error: null,
        mensaje: null
    });
});

// ===== POST /login - Procesar login =====
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar que los campos no estén vacíos
        if (!email || !password) {
            return res.render('login', {
                error: 'Por favor completa todos los campos',
                mensaje: null
            });
        }

        // Buscar usuario por email
        const usuario = await Usuario.findOne({ email: email.toLowerCase() });

        if (!usuario) {
            return res.render('login', {
                error: 'Credenciales incorrectas',
                mensaje: null
            });
        }

        // Verificar si el usuario está activo
        if (!usuario.activo) {
            return res.render('login', {
                error: 'Tu cuenta ha sido desactivada. Contacta al administrador.',
                mensaje: null
            });
        }

        // Comparar contraseña
        const passwordValido = await usuario.compararPassword(password);

        if (!passwordValido) {
            return res.render('login', {
                error: 'Credenciales incorrectas',
                mensaje: null
            });
        }

        // Actualizar último acceso
        usuario.ultimoAcceso = new Date();
        await usuario.save();

        // Crear sesión
        req.session.usuario = {
            id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        };

        // Redirigir al sistema
        res.redirect('/sistema');

    } catch (error) {
        console.error('Error en login:', error);
        res.render('login', {
            error: 'Error al iniciar sesión. Intenta nuevamente.',
            mensaje: null
        });
    }
});

// ===== GET /registro - Mostrar formulario de registro =====
router.get('/registro', redirigirSiAutenticado, (req, res) => {
    res.render('registro', {
        error: null,
        mensaje: null
    });
});

// ===== POST /registro - Crear nuevo usuario =====
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password, confirmarPassword, rol } = req.body;

        // Validaciones
        if (!nombre || !email || !password || !confirmarPassword) {
            return res.render('registro', {
                error: 'Por favor completa todos los campos',
                mensaje: null
            });
        }

        if (password !== confirmarPassword) {
            return res.render('registro', {
                error: 'Las contraseñas no coinciden',
                mensaje: null
            });
        }

        if (password.length < 6) {
            return res.render('registro', {
                error: 'La contraseña debe tener al menos 6 caracteres',
                mensaje: null
            });
        }

        // Verificar si el email ya existe
        const usuarioExistente = await Usuario.findOne({ email: email.toLowerCase() });
        
        if (usuarioExistente) {
            return res.render('registro', {
                error: 'Este correo electrónico ya está registrado',
                mensaje: null
            });
        }

        // Crear nuevo usuario
        const nuevoUsuario = new Usuario({
            nombre,
            email: email.toLowerCase(),
            password, // Se encripta automáticamente en el modelo
            rol: rol || 'operador' // Por defecto operador
        });

        await nuevoUsuario.save();

        // Redirigir al login con mensaje de éxito
        res.render('login', {
            error: null,
            mensaje: '¡Registro exitoso! Ahora puedes iniciar sesión.'
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.render('registro', {
            error: 'Error al crear la cuenta. Intenta nuevamente.',
            mensaje: null
        });
    }
});

// ===== GET /logout - Cerrar sesión =====
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error al cerrar sesión:', err);
        }
        res.redirect('/login');
    });
});

module.exports = router;