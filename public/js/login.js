// ===== TOGGLE PASSWORD VISIBILITY =====
const togglePasswordBtn = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
const eyeIcon = document.getElementById('eyeIcon');
const eyeOffIcon = document.getElementById('eyeOffIcon');

if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        
        if (type === 'text') {
            eyeIcon.style.display = 'none';
            eyeOffIcon.style.display = 'block';
        } else {
            eyeIcon.style.display = 'block';
            eyeOffIcon.style.display = 'none';
        }
    });
}

// ===== VALIDACIÓN DEL FORMULARIO =====
const loginForm = document.querySelector('.login-form');

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) {
            e.preventDefault();
            mostrarAlerta('Por favor completa todos los campos', 'error');
            return;
        }

        if (!validarEmail(email)) {
            e.preventDefault();
            mostrarAlerta('Por favor ingresa un correo válido', 'error');
            return;
        }

        // Mostrar loading en el botón
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i data-lucide="loader"></i> Iniciando sesión...';
        lucide.createIcons();
    });
}

// ===== FUNCIÓN VALIDAR EMAIL =====
function validarEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// ===== FUNCIÓN MOSTRAR ALERTA =====
function mostrarAlerta(mensaje, tipo) {
    // Eliminar alertas anteriores
    const alertasAnteriores = document.querySelectorAll('.alert');
    alertasAnteriores.forEach(alerta => alerta.remove());

    // Crear nueva alerta
    const alert = document.createElement('div');
    alert.className = `alert alert-${tipo}`;
    alert.innerHTML = `
        <i data-lucide="${tipo === 'error' ? 'alert-circle' : 'check-circle'}"></i>
        <span>${mensaje}</span>
    `;

    // Insertar antes del formulario
    const formWrapper = document.querySelector('.login-form');
    formWrapper.parentNode.insertBefore(alert, formWrapper);

    // Recrear iconos de Lucide
    lucide.createIcons();

    // Auto-remover después de 5 segundos
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// ===== AUTO-FILL DE USUARIOS DEMO (SOLO DESARROLLO) =====
const demoItems = document.querySelectorAll('.demo-item');

demoItems.forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
        const texto = item.textContent;
        const match = texto.match(/([^\s@]+@[^\s@]+\.[^\s@]+)\s*\/\s*(\d+)/);
        
        if (match) {
            document.getElementById('email').value = match[1];
            document.getElementById('password').value = match[2];
            
            // Efecto visual
            item.style.background = 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)';
            item.style.color = 'white';
            
            setTimeout(() => {
                item.style.background = 'var(--white)';
                item.style.color = 'var(--gray-700)';
            }, 300);
        }
    });
});

// ===== AUTO-CERRAR ALERTAS =====
document.addEventListener('DOMContentLoaded', () => {
    const alertas = document.querySelectorAll('.alert');
    
    alertas.forEach(alerta => {
        setTimeout(() => {
            alerta.style.transition = 'opacity 0.3s';
            alerta.style.opacity = '0';
            setTimeout(() => alerta.remove(), 300);
        }, 5000);
    });
});

// ===== LOG DE CONSOLA =====
console.log('%c🔐 Login Page Cargada', 'color: #4f46e5; font-size: 16px; font-weight: bold;');
console.log('%c📦 InventoryPro - Axosoft Mind', 'color: #6b7280; font-size: 12px;');