const mongoose = require('mongoose');

const movimientoSchema = new mongoose.Schema({
    tipo: {
        type: String,
        required: [true, 'El tipo de movimiento es obligatorio'],
        enum: ['Entrada', 'Salida', 'Ajuste', 'Devolución'],
        uppercase: true
    },
    producto: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: [true, 'El producto es obligatorio']
    },
    cantidad: {
        type: Number,
        required: [true, 'La cantidad es obligatoria'],
        min: [1, 'La cantidad debe ser mayor a 0']
    },
    // Stock antes y después del movimiento
    stockAnterior: {
        type: Number,
        required: true
    },
    stockNuevo: {
        type: Number,
        required: true
    },
    // Motivo del movimiento
    motivo: {
        type: String,
        required: [true, 'El motivo es obligatorio'],
        enum: [
            'Compra',
            'Venta',
            'Merma',
            'Robo',
            'Devolución Cliente',
            'Devolución Proveedor',
            'Ajuste Inventario',
            'Donación',
            'Daño',
            'Vencimiento',
            'Otro'
        ]
    },
    descripcion: {
        type: String,
        trim: true
    },
    // Datos de la transacción
    precioUnitario: {
        type: Number,
        min: 0
    },
    valorTotal: {
        type: Number,
        min: 0
    },
    // Documentos relacionados
    numeroDocumento: {
        type: String,
        trim: true
    },
    // Proveedor o cliente (según el tipo)
    tercero: {
        type: String,
        trim: true
    },
    // Usuario que realizó el movimiento
    realizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    // Usuario que autorizó (para movimientos críticos)
    autorizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    },
    // Estado del movimiento
    estado: {
        type: String,
        enum: ['Pendiente', 'Completado', 'Cancelado'],
        default: 'Completado'
    },
    // Notas adicionales
    notas: {
        type: String,
        trim: true
    },
    // Fecha del movimiento (puede ser diferente a la fecha de registro)
    fechaMovimiento: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Índices para búsquedas optimizadas
movimientoSchema.index({ producto: 1, fechaMovimiento: -1 });
movimientoSchema.index({ tipo: 1, fechaMovimiento: -1 });
movimientoSchema.index({ realizadoPor: 1 });
movimientoSchema.index({ fechaMovimiento: -1 });
movimientoSchema.index({ estado: 1 });

// Middleware pre-save: calcular valor total
movimientoSchema.pre('save', function(next) {
    if (this.precioUnitario && this.cantidad) {
        this.valorTotal = this.precioUnitario * this.cantidad;
    }
    next();
});

// Método para generar número de folio único
movimientoSchema.statics.generarFolio = async function(tipo) {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    
    const prefijo = tipo === 'Entrada' ? 'ENT' : tipo === 'Salida' ? 'SAL' : 'AJU';
    
    // Contar movimientos del mes
    const count = await this.countDocuments({
        tipo: tipo,
        fechaMovimiento: {
            $gte: new Date(año, fecha.getMonth(), 1),
            $lt: new Date(año, fecha.getMonth() + 1, 1)
        }
    });
    
    const numero = String(count + 1).padStart(4, '0');
    return `${prefijo}-${año}${mes}-${numero}`;
};

// Método para obtener resumen de movimientos
movimientoSchema.statics.obtenerResumen = async function(fechaInicio, fechaFin) {
    return await this.aggregate([
        {
            $match: {
                fechaMovimiento: {
                    $gte: fechaInicio,
                    $lte: fechaFin
                },
                estado: 'Completado'
            }
        },
        {
            $group: {
                _id: '$tipo',
                totalMovimientos: { $sum: 1 },
                cantidadTotal: { $sum: '$cantidad' },
                valorTotal: { $sum: '$valorTotal' }
            }
        }
    ]);
};

module.exports = mongoose.model('Movimiento', movimientoSchema);