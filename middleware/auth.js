// ===== MIDDLEWARE DE AUTENTICACIÓN =====
// Verifica si el usuario tiene una sesión activa

const verificarAutenticacion = (req, res, next) => {
    // Verifica si existe la sesión del usuario
    if (req.session && req.session.usuario) {
        // Usuario autenticado, continuar
        return next();
    }
    
    // No autenticado, redirigir al login
    return res.redirect('/login');
};

// Middleware para verificar roles específicos
const verificarRol = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.session || !req.session.usuario) {
            return res.redirect('/login');
        }

        const rolUsuario = req.session.usuario.rol;
        
        if (rolesPermitidos.includes(rolUsuario)) {
            return next();
        }

        // Usuario no tiene permiso
        return res.status(403).render('error', {
            mensaje: 'No tienes permisos para acceder a esta sección',
            codigo: 403
        });
    };
};

// Middleware para redirigir usuarios ya autenticados
const redirigirSiAutenticado = (req, res, next) => {
    if (req.session && req.session.usuario) {
        return res.redirect('/sistema');
    }
    next();
};

module.exports = {
    verificarAutenticacion,
    verificarRol,
    redirigirSiAutenticado
};