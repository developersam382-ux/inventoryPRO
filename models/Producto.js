const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: [true, 'El código del producto es obligatorio'],
        unique: true,
        uppercase: true,
        trim: true
    },
    nombre: {
        type: String,
        required: [true, 'El nombre del producto es obligatorio'],
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    categoria: {
        type: String,
        required: [true, 'La categoría es obligatoria'],
        enum: ['Electrónica', 'Alimentos', 'Ropa', 'Hogar', 'Herramientas', 'Oficina', 'Otros']
    },
    unidadMedida: {
        type: String,
        required: [true, 'La unidad de medida es obligatoria'],
        enum: ['Pieza', 'Kilogramo', 'Litro', 'Metro', 'Caja', 'Paquete']
    },
    precioCompra: {
        type: Number,
        required: [true, 'El precio de compra es obligatorio'],
        min: [0, 'El precio de compra no puede ser negativo']
    },
    precioVenta: {
        type: Number,
        required: [true, 'El precio de venta es obligatorio'],
        min: [0, 'El precio de venta no puede ser negativo']
    },
    stock: {
        type: Number,
        default: 0,
        min: [0, 'El stock no puede ser negativo']
    },
    stockMinimo: {
        type: Number,
        default: 5,
        min: [0, 'El stock mínimo no puede ser negativo']
    },
    stockMaximo: {
        type: Number,
        default: 100
    },
    proveedor: {
        type: String,
        trim: true
    },
    ubicacion: {
        type: String,
        trim: true,
        default: 'Almacén General'
    },
    imagen: {
        type: String,
        default: '/images/producto-default.png'
    },
    estado: {
        type: String,
        enum: ['Activo', 'Inactivo', 'Descontinuado'],
        default: 'Activo'
    },
    // Usuario que registró el producto
    creadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    // Última actualización
    actualizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    }
}, {
    timestamps: true // Agrega createdAt y updatedAt automáticamente
});

// Índices para búsquedas más rápidas
productoSchema.index({ codigo: 1 });
productoSchema.index({ nombre: 'text', descripcion: 'text' });
productoSchema.index({ categoria: 1 });
productoSchema.index({ estado: 1 });

// Virtual para calcular el margen de ganancia
productoSchema.virtual('margenGanancia').get(function() {
    if (this.precioCompra === 0) return 0;
    return ((this.precioVenta - this.precioCompra) / this.precioCompra * 100).toFixed(2);
});

// Virtual para verificar si el stock está bajo
productoSchema.virtual('stockBajo').get(function() {
    return this.stock <= this.stockMinimo;
});

// Virtual para calcular el valor total del inventario
productoSchema.virtual('valorInventario').get(function() {
    return (this.stock * this.precioVenta).toFixed(2);
});

// Método para actualizar el stock
productoSchema.methods.actualizarStock = function(cantidad, tipo) {
    if (tipo === 'entrada') {
        this.stock += cantidad;
    } else if (tipo === 'salida') {
        if (this.stock >= cantidad) {
            this.stock -= cantidad;
        } else {
            throw new Error('Stock insuficiente');
        }
    }
    return this.save();
};

// Configurar para que los virtuals se incluyan en JSON
productoSchema.set('toJSON', { virtuals: true });
productoSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Producto', productoSchema);