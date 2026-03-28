-- =========================================================
-- Schema inicial para ecommerce fullstack de bootcamp
-- Base de datos: PostgreSQL
-- Objetivo:
--   Crear tablas, constraints e indices iniciales
--   para usuarios, catalogo, carrito, ordenes y testimonios.
-- =========================================================

-- ---------------------------------------------------------
-- Limpieza opcional para entorno de desarrollo
-- Descomentar solo si se necesita recrear el esquema
-- ---------------------------------------------------------
-- DROP TABLE IF EXISTS testimonios_clientes CASCADE;
-- DROP TABLE IF EXISTS email_verification_tokens CASCADE;
-- DROP TABLE IF EXISTS orden_items CASCADE;
-- DROP TABLE IF EXISTS ordenes CASCADE;
-- DROP TABLE IF EXISTS carrito_items CASCADE;
-- DROP TABLE IF EXISTS carritos CASCADE;
-- DROP TABLE IF EXISTS producto_imagenes CASCADE;
-- DROP TABLE IF EXISTS productos CASCADE;
-- DROP TABLE IF EXISTS marcas CASCADE;
-- DROP TABLE IF EXISTS categorias CASCADE;
-- DROP TABLE IF EXISTS usuarios CASCADE;
-- DROP TABLE IF EXISTS roles CASCADE;

-- ---------------------------------------------------------
-- Tabla: roles
-- Almacena los perfiles de acceso del sistema
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_roles_nombre UNIQUE (nombre)
);

-- ---------------------------------------------------------
-- Tabla: usuarios
-- Guarda los usuarios del sistema y su estado de verificacion
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    rol_id BIGINT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    email_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    email_verificado_at TIMESTAMPTZ,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    telefono VARCHAR(30),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_usuarios_rol
        FOREIGN KEY (rol_id)
        REFERENCES roles (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT uq_usuarios_email UNIQUE (email),
    CONSTRAINT chk_usuarios_email_formato
        CHECK (POSITION('@' IN email) > 1),
    CONSTRAINT chk_usuarios_email_verificado_fecha
        CHECK (
            (email_verificado = FALSE AND email_verificado_at IS NULL)
            OR
            (email_verificado = TRUE AND email_verificado_at IS NOT NULL)
        )
);

-- ---------------------------------------------------------
-- Tabla: email_verification_tokens
-- Guarda tokens temporales para validar el correo.
-- Por seguridad almacenamos el hash del token y no el token plano.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_email_verification_tokens_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT uq_email_verification_tokens_hash UNIQUE (token_hash),
    CONSTRAINT chk_email_verification_tokens_expiration
        CHECK (expires_at > created_at)
);

-- ---------------------------------------------------------
-- Tabla: categorias
-- Clasifica los productos del catalogo
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    descripcion TEXT,
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_categorias_nombre UNIQUE (nombre),
    CONSTRAINT uq_categorias_slug UNIQUE (slug)
);

-- ---------------------------------------------------------
-- Tabla: marcas
-- Representa marcas o proveedores para catalogo y landing
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS marcas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    descripcion TEXT,
    logo_url TEXT,
    sitio_web TEXT,
    mostrar_en_landing BOOLEAN NOT NULL DEFAULT TRUE,
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_marcas_nombre UNIQUE (nombre),
    CONSTRAINT uq_marcas_slug UNIQUE (slug)
);

-- ---------------------------------------------------------
-- Tabla: productos
-- Contiene la informacion principal de cada producto
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
    id BIGSERIAL PRIMARY KEY,
    categoria_id BIGINT NOT NULL,
    marca_id BIGINT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL,
    descripcion_corta VARCHAR(255),
    descripcion_larga TEXT,
    sku VARCHAR(80) NOT NULL,
    precio NUMERIC(12,2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_productos_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categorias (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_productos_marca
        FOREIGN KEY (marca_id)
        REFERENCES marcas (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT uq_productos_slug UNIQUE (slug),
    CONSTRAINT uq_productos_sku UNIQUE (sku),
    CONSTRAINT chk_productos_precio_no_negativo CHECK (precio >= 0),
    CONSTRAINT chk_productos_stock_no_negativo CHECK (stock >= 0)
);

-- ---------------------------------------------------------
-- Tabla: producto_imagenes
-- Permite multiples imagenes por producto
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS producto_imagenes (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    url TEXT NOT NULL,
    texto_alternativo VARCHAR(255),
    es_principal BOOLEAN NOT NULL DEFAULT FALSE,
    orden INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_producto_imagenes_producto
        FOREIGN KEY (producto_id)
        REFERENCES productos (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT chk_producto_imagenes_orden_positivo CHECK (orden > 0)
);

-- ---------------------------------------------------------
-- Tabla: carritos
-- Cada usuario puede tener varios historicamente,
-- pero solo uno activo a la vez
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS carritos (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_carritos_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT chk_carritos_estado
        CHECK (estado IN ('activo', 'convertido', 'abandonado'))
);

-- ---------------------------------------------------------
-- Tabla: carrito_items
-- Detalle de productos agregados al carrito
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS carrito_items (
    id BIGSERIAL PRIMARY KEY,
    carrito_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario_referencia NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_carrito_items_carrito
        FOREIGN KEY (carrito_id)
        REFERENCES carritos (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_carrito_items_producto
        FOREIGN KEY (producto_id)
        REFERENCES productos (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT uq_carrito_items_carrito_producto UNIQUE (carrito_id, producto_id),
    CONSTRAINT chk_carrito_items_cantidad_positiva CHECK (cantidad > 0),
    CONSTRAINT chk_carrito_items_precio_no_negativo CHECK (precio_unitario_referencia >= 0)
);

-- ---------------------------------------------------------
-- Tabla: ordenes
-- Cabecera de compra confirmada
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS ordenes (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    numero_orden VARCHAR(30) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    subtotal NUMERIC(12,2) NOT NULL,
    total NUMERIC(12,2) NOT NULL,
    observaciones TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_ordenes_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT uq_ordenes_numero_orden UNIQUE (numero_orden),
    CONSTRAINT chk_ordenes_estado
        CHECK (estado IN ('pendiente', 'pagada', 'enviada', 'entregada', 'cancelada')),
    CONSTRAINT chk_ordenes_subtotal_no_negativo CHECK (subtotal >= 0),
    CONSTRAINT chk_ordenes_total_no_negativo CHECK (total >= 0),
    CONSTRAINT chk_ordenes_total_mayor_igual_subtotal CHECK (total >= subtotal)
);

-- ---------------------------------------------------------
-- Tabla: orden_items
-- Detalle historico de los productos comprados
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS orden_items (
    id BIGSERIAL PRIMARY KEY,
    orden_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    nombre_producto VARCHAR(150) NOT NULL,
    sku_producto VARCHAR(80) NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario NUMERIC(12,2) NOT NULL,
    subtotal NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_orden_items_orden
        FOREIGN KEY (orden_id)
        REFERENCES ordenes (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_orden_items_producto
        FOREIGN KEY (producto_id)
        REFERENCES productos (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT uq_orden_items_orden_producto UNIQUE (orden_id, producto_id),
    CONSTRAINT chk_orden_items_cantidad_positiva CHECK (cantidad > 0),
    CONSTRAINT chk_orden_items_precio_no_negativo CHECK (precio_unitario >= 0),
    CONSTRAINT chk_orden_items_subtotal_no_negativo CHECK (subtotal >= 0)
);

-- ---------------------------------------------------------
-- Tabla: testimonios_clientes
-- Opiniones de clientes para mostrar en la tienda
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonios_clientes (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    titulo VARCHAR(150),
    contenido TEXT NOT NULL,
    calificacion INTEGER NOT NULL,
    aprobado BOOLEAN NOT NULL DEFAULT FALSE,
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_testimonios_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT chk_testimonios_calificacion_rango CHECK (calificacion BETWEEN 1 AND 5)
);

-- ---------------------------------------------------------
-- Indice unico parcial:
-- asegura un solo carrito activo por usuario
-- ---------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS ux_carritos_usuario_activo
    ON carritos (usuario_id)
    WHERE estado = 'activo';

-- ---------------------------------------------------------
-- Indice unico parcial:
-- asegura una sola imagen principal por producto
-- ---------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS ux_producto_imagenes_principal
    ON producto_imagenes (producto_id)
    WHERE es_principal = TRUE;

-- ---------------------------------------------------------
-- Indices para consultas frecuentes
-- ---------------------------------------------------------
CREATE INDEX IF NOT EXISTS ix_usuarios_rol_id
    ON usuarios (rol_id);

CREATE INDEX IF NOT EXISTS ix_usuarios_email_verificado
    ON usuarios (email_verificado);

CREATE INDEX IF NOT EXISTS ix_email_verification_tokens_usuario_id
    ON email_verification_tokens (usuario_id);

CREATE INDEX IF NOT EXISTS ix_email_verification_tokens_expires_at
    ON email_verification_tokens (expires_at);

CREATE INDEX IF NOT EXISTS ix_productos_categoria_id
    ON productos (categoria_id);

CREATE INDEX IF NOT EXISTS ix_productos_marca_id
    ON productos (marca_id);

CREATE INDEX IF NOT EXISTS ix_productos_activo
    ON productos (activo);

CREATE INDEX IF NOT EXISTS ix_productos_destacado
    ON productos (destacado);

CREATE INDEX IF NOT EXISTS ix_productos_nombre
    ON productos (nombre);

CREATE INDEX IF NOT EXISTS ix_producto_imagenes_producto_id
    ON producto_imagenes (producto_id);

CREATE INDEX IF NOT EXISTS ix_carritos_usuario_id
    ON carritos (usuario_id);

CREATE INDEX IF NOT EXISTS ix_carrito_items_carrito_id
    ON carrito_items (carrito_id);

CREATE INDEX IF NOT EXISTS ix_carrito_items_producto_id
    ON carrito_items (producto_id);

CREATE INDEX IF NOT EXISTS ix_ordenes_usuario_id
    ON ordenes (usuario_id);

CREATE INDEX IF NOT EXISTS ix_ordenes_estado
    ON ordenes (estado);

CREATE INDEX IF NOT EXISTS ix_ordenes_created_at
    ON ordenes (created_at);

CREATE INDEX IF NOT EXISTS ix_orden_items_orden_id
    ON orden_items (orden_id);

CREATE INDEX IF NOT EXISTS ix_orden_items_producto_id
    ON orden_items (producto_id);

CREATE INDEX IF NOT EXISTS ix_testimonios_aprobado
    ON testimonios_clientes (aprobado);

CREATE INDEX IF NOT EXISTS ix_testimonios_destacado
    ON testimonios_clientes (destacado);

-- ---------------------------------------------------------
-- Datos iniciales recomendados
-- Insertar roles base del sistema
-- ---------------------------------------------------------
INSERT INTO roles (nombre, descripcion)
VALUES
    ('cliente', 'Usuario comprador del ecommerce'),
    ('administrador', 'Usuario con permisos de gestion')
ON CONFLICT (nombre) DO NOTHING;
