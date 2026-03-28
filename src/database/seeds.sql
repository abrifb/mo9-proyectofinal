-- =========================================================
-- Seed inicial para ecommerce fullstack de bootcamp
-- Base de datos: PostgreSQL
-- Requiere haber ejecutado schema.sql previamente
-- =========================================================

-- ---------------------------------------------------------
-- Como usar este archivo
-- 1. Ejecutar primero el schema.sql para crear el modelo.
-- 2. Ejecutar luego este seed para cargar datos de ejemplo.
-- 3. Este archivo intenta ser reutilizable con ON CONFLICT
--    y validaciones WHERE NOT EXISTS cuando es posible.
-- ---------------------------------------------------------

-- ---------------------------------------------------------
-- Reset sugerido para entorno local de desarrollo
-- Descomentar solo si quieres vaciar datos y volver a cargar.
-- ---------------------------------------------------------
-- TRUNCATE TABLE
--     testimonios_clientes,
--     orden_items,
--     ordenes,
--     carrito_items,
--     carritos,
--     producto_imagenes,
--     productos,
--     marcas,
--     categorias,
--     usuarios,
--     roles
-- RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------
-- Roles base del sistema
-- ---------------------------------------------------------
INSERT INTO roles (nombre, descripcion)
VALUES
    ('cliente', 'Usuario comprador del ecommerce'),
    ('administrador', 'Usuario con permisos de gestion')
ON CONFLICT (nombre) DO NOTHING;

-- ---------------------------------------------------------
-- Categorias iniciales
-- Cantidad solicitada: 6
-- ---------------------------------------------------------
INSERT INTO categorias (nombre, slug, descripcion, activa)
VALUES
    ('Zapatillas', 'zapatillas', 'Calzado deportivo y urbano para uso diario o entrenamiento', TRUE),
    ('Remeras', 'remeras', 'Prendas superiores casuales y deportivas', TRUE),
    ('Mochilas', 'mochilas', 'Mochilas para estudio, ciudad y escapadas', TRUE),
    ('Accesorios', 'accesorios', 'Complementos para entrenamiento y uso cotidiano', TRUE),
    ('Pantalones', 'pantalones', 'Pantalones deportivos, joggers y calzas', TRUE),
    ('Auriculares', 'auriculares', 'Audio personal para musica, trabajo o deporte', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------
-- Marcas o proveedores para catalogo y landing
-- Cantidad solicitada: 6
-- Todas quedan visibles en landing
-- ---------------------------------------------------------
INSERT INTO marcas (nombre, slug, descripcion, logo_url, sitio_web, mostrar_en_landing, activa)
VALUES
    ('Nova Run', 'nova-run', 'Marca orientada a running y rendimiento urbano', 'https://placehold.co/240x120?text=Nova+Run', 'https://example.com/nova-run', TRUE, TRUE),
    ('Urban Pulse', 'urban-pulse', 'Indumentaria urbana con enfoque joven y versatil', 'https://placehold.co/240x120?text=Urban+Pulse', 'https://example.com/urban-pulse', TRUE, TRUE),
    ('Trail Pack', 'trail-pack', 'Proveedor de mochilas y accesorios outdoor', 'https://placehold.co/240x120?text=Trail+Pack', 'https://example.com/trail-pack', TRUE, TRUE),
    ('Core Fit', 'core-fit', 'Accesorios y productos fitness para entrenamiento diario', 'https://placehold.co/240x120?text=Core+Fit', 'https://example.com/core-fit', TRUE, TRUE),
    ('Andes Sound', 'andes-sound', 'Marca de audio pensada para movilidad y trabajo remoto', 'https://placehold.co/240x120?text=Andes+Sound', 'https://example.com/andes-sound', TRUE, TRUE),
    ('Patagonia Wear', 'patagonia-wear', 'Ropa funcional para ciudad, viaje y actividad al aire libre', 'https://placehold.co/240x120?text=Patagonia+Wear', 'https://example.com/patagonia-wear', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------
-- Usuarios
-- Cantidad solicitada:
--   1 administrador
--   3 clientes
-- Nota:
--   password_hash contiene placeholders y debe reemplazarse
--   por hashes reales generados con bcrypt en desarrollo real.
-- ---------------------------------------------------------
INSERT INTO usuarios (
    rol_id, nombre, apellido, email, password_hash,
    email_verificado, email_verificado_at, activo, telefono, avatar_url
)
SELECT
    r.id,
    'Valentina',
    'Admin',
    'admin@tiendabootcamp.cl',
    '$2b$10$AdminHashDeEjemploReemplazarConBcryptReal000001',
    TRUE,
    NOW() - INTERVAL '60 days',
    TRUE,
    '+56970000001',
    'https://placehold.co/200x200?text=Admin'
FROM roles r
WHERE r.nombre = 'administrador'
ON CONFLICT (email) DO NOTHING;

INSERT INTO usuarios (
    rol_id, nombre, apellido, email, password_hash,
    email_verificado, email_verificado_at, activo, telefono, avatar_url
)
SELECT
    r.id,
    'Carla',
    'Mendoza',
    'carla@tiendabootcamp.cl',
    '$2b$10$ClienteHashEjemplo0000000000000000000000000001',
    TRUE,
    NOW() - INTERVAL '45 days',
    TRUE,
    '+56970000002',
    'https://placehold.co/200x200?text=Carla'
FROM roles r
WHERE r.nombre = 'cliente'
ON CONFLICT (email) DO NOTHING;

INSERT INTO usuarios (
    rol_id, nombre, apellido, email, password_hash,
    email_verificado, email_verificado_at, activo, telefono, avatar_url
)
SELECT
    r.id,
    'Diego',
    'Soto',
    'diego@tiendabootcamp.cl',
    '$2b$10$ClienteHashEjemplo0000000000000000000000000002',
    TRUE,
    NOW() - INTERVAL '20 days',
    TRUE,
    '+56970000003',
    'https://placehold.co/200x200?text=Diego'
FROM roles r
WHERE r.nombre = 'cliente'
ON CONFLICT (email) DO NOTHING;

INSERT INTO usuarios (
    rol_id, nombre, apellido, email, password_hash,
    email_verificado, email_verificado_at, activo, telefono, avatar_url
)
SELECT
    r.id,
    'Fernanda',
    'Rojas',
    'fernanda@tiendabootcamp.cl',
    '$2b$10$ClienteHashEjemplo0000000000000000000000000003',
    FALSE,
    NULL,
    TRUE,
    '+56970000004',
    'https://placehold.co/200x200?text=Fer'
FROM roles r
WHERE r.nombre = 'cliente'
ON CONFLICT (email) DO NOTHING;

-- ---------------------------------------------------------
-- Productos
-- Cantidad solicitada: 15
-- Nota:
--   El esquema actual no tiene campos explicitos para "reciente"
--   o "mas vendido". Por eso:
--   - "destacado" se marca con la columna destacada.
--   - "reciente" se sugiere por created_at mas cercano.
--   - "mas vendido" se infiere desde orden_items.
-- ---------------------------------------------------------
INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Zapatilla Nova Sprint',
    'zapatilla-nova-sprint',
    'Zapatilla liviana para running urbano',
    'Modelo comodo y respirable, ideal para entrenamientos cortos, caminatas y uso diario.',
    'NR-ZAP-001',
    59990,
    28,
    TRUE,
    TRUE,
    NOW() - INTERVAL '40 days',
    NOW() - INTERVAL '5 days'
FROM categorias c, marcas m
WHERE c.slug = 'zapatillas' AND m.slug = 'nova-run'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Zapatilla Nova Pace',
    'zapatilla-nova-pace',
    'Calzado para entrenamientos diarios',
    'Opcion equilibrada para quienes buscan amortiguacion media y buena estabilidad.',
    'NR-ZAP-002',
    68990,
    16,
    TRUE,
    TRUE,
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '2 days'
FROM categorias c, marcas m
WHERE c.slug = 'zapatillas' AND m.slug = 'nova-run'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Remera Urban Basic',
    'remera-urban-basic',
    'Remera de algodon para uso diario',
    'Prenda versatil de corte regular, facil de combinar para looks casuales.',
    'UP-REM-001',
    19990,
    42,
    TRUE,
    TRUE,
    NOW() - INTERVAL '35 days',
    NOW() - INTERVAL '3 days'
FROM categorias c, marcas m
WHERE c.slug = 'remeras' AND m.slug = 'urban-pulse'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Remera Urban Oversize',
    'remera-urban-oversize',
    'Remera oversize con estilo streetwear',
    'Modelo holgado, suave al tacto y pensado para outfits urbanos contemporaneos.',
    'UP-REM-002',
    24990,
    30,
    FALSE,
    TRUE,
    NOW() - INTERVAL '8 days',
    NOW() - INTERVAL '1 day'
FROM categorias c, marcas m
WHERE c.slug = 'remeras' AND m.slug = 'urban-pulse'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Mochila Trail Explorer 25L',
    'mochila-trail-explorer-25l',
    'Mochila resistente para ciudad y escapadas',
    'Cuenta con compartimento acolchado, bolsillos laterales y correas ergonomicas.',
    'TP-MOC-001',
    45990,
    18,
    FALSE,
    TRUE,
    NOW() - INTERVAL '60 days',
    NOW() - INTERVAL '20 days'
FROM categorias c, marcas m
WHERE c.slug = 'mochilas' AND m.slug = 'trail-pack'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Mochila Trail Commute 18L',
    'mochila-trail-commute-18l',
    'Mochila compacta para oficina y universidad',
    'Diseno liviano con espacio para notebook, cuadernos y accesorios esenciales.',
    'TP-MOC-002',
    38990,
    22,
    TRUE,
    TRUE,
    NOW() - INTERVAL '14 days',
    NOW() - INTERVAL '4 days'
FROM categorias c, marcas m
WHERE c.slug = 'mochilas' AND m.slug = 'trail-pack'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Botella Core Fit 750ml',
    'botella-core-fit-750ml',
    'Botella reutilizable para entrenamiento',
    'Accesorio practico, liviano y libre de BPA para gimnasio o uso diario.',
    'CF-ACC-001',
    12990,
    60,
    FALSE,
    TRUE,
    NOW() - INTERVAL '50 days',
    NOW() - INTERVAL '12 days'
FROM categorias c, marcas m
WHERE c.slug = 'accesorios' AND m.slug = 'core-fit'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Mat de Yoga Core Fit',
    'mat-yoga-core-fit',
    'Mat antideslizante para entrenamiento y movilidad',
    'Ideal para rutinas de elongacion, pilates o yoga en casa y estudio.',
    'CF-ACC-002',
    22990,
    25,
    FALSE,
    TRUE,
    NOW() - INTERVAL '18 days',
    NOW() - INTERVAL '6 days'
FROM categorias c, marcas m
WHERE c.slug = 'accesorios' AND m.slug = 'core-fit'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Jogger Patagonia Move',
    'jogger-patagonia-move',
    'Pantalon jogger comodo para ciudad y descanso',
    'Tela suave con ajuste en cintura y tobillos, pensado para uso cotidiano.',
    'PW-PAN-001',
    34990,
    20,
    TRUE,
    TRUE,
    NOW() - INTERVAL '26 days',
    NOW() - INTERVAL '7 days'
FROM categorias c, marcas m
WHERE c.slug = 'pantalones' AND m.slug = 'patagonia-wear'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Calza Patagonia Flex',
    'calza-patagonia-flex',
    'Calza elasticada para entrenamiento funcional',
    'Prenda ajustada con buena elasticidad y secado rapido para rutinas intensas.',
    'PW-PAN-002',
    32990,
    24,
    FALSE,
    TRUE,
    NOW() - INTERVAL '6 days',
    NOW() - INTERVAL '1 day'
FROM categorias c, marcas m
WHERE c.slug = 'pantalones' AND m.slug = 'patagonia-wear'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Auriculares Andes Sound Go',
    'auriculares-andes-sound-go',
    'Auriculares inalambricos para movilidad diaria',
    'Modelo compacto con estuche de carga y autonomia para trayectos o estudio.',
    'AS-AUR-001',
    39990,
    27,
    TRUE,
    TRUE,
    NOW() - INTERVAL '30 days',
    NOW() - INTERVAL '8 days'
FROM categorias c, marcas m
WHERE c.slug = 'auriculares' AND m.slug = 'andes-sound'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Auriculares Andes Sound Max',
    'auriculares-andes-sound-max',
    'Auriculares over-ear para trabajo y entretenimiento',
    'Modelo comodo con buena aislacion pasiva para sesiones largas de uso.',
    'AS-AUR-002',
    54990,
    14,
    FALSE,
    TRUE,
    NOW() - INTERVAL '12 days',
    NOW() - INTERVAL '2 days'
FROM categorias c, marcas m
WHERE c.slug = 'auriculares' AND m.slug = 'andes-sound'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Cinturon Running Core Fit',
    'cinturon-running-core-fit',
    'Cinturon elastico para llevar llaves y celular',
    'Accesorio discreto y liviano para trote, caminatas y carreras cortas.',
    'CF-ACC-003',
    14990,
    34,
    FALSE,
    TRUE,
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '1 day'
FROM categorias c, marcas m
WHERE c.slug = 'accesorios' AND m.slug = 'core-fit'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Mochila Trail Weekender 32L',
    'mochila-trail-weekender-32l',
    'Mochila amplia para salidas de fin de semana',
    'Diseno de mayor capacidad con compartimentos internos y correas reforzadas.',
    'TP-MOC-003',
    52990,
    10,
    FALSE,
    TRUE,
    NOW() - INTERVAL '22 days',
    NOW() - INTERVAL '10 days'
FROM categorias c, marcas m
WHERE c.slug = 'mochilas' AND m.slug = 'trail-pack'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO productos (
    categoria_id, marca_id, nombre, slug, descripcion_corta, descripcion_larga,
    sku, precio, stock, destacado, activo, created_at, updated_at
)
SELECT c.id, m.id,
    'Zapatilla Nova Street',
    'zapatilla-nova-street',
    'Zapatilla casual inspirada en running',
    'Pensada para uso urbano con look deportivo y pisada comoda durante todo el dia.',
    'NR-ZAP-003',
    64990,
    21,
    TRUE,
    TRUE,
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '1 day'
FROM categorias c, marcas m
WHERE c.slug = 'zapatillas' AND m.slug = 'nova-run'
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------
-- Imagenes de productos
-- Se carga al menos una imagen por producto y algunas secundarias
-- ---------------------------------------------------------
INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Nova+Sprint', 'Zapatilla Nova Sprint vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'zapatilla-nova-sprint'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Nova+Sprint'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Nova+Pace', 'Zapatilla Nova Pace vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'zapatilla-nova-pace'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Nova+Pace'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Urban+Basic', 'Remera Urban Basic vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'remera-urban-basic'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Urban+Basic'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Urban+Oversize', 'Remera Urban Oversize vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'remera-urban-oversize'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Urban+Oversize'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Explorer+25L', 'Mochila Trail Explorer 25L vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'mochila-trail-explorer-25l'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Explorer+25L'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Commute+18L', 'Mochila Trail Commute 18L vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'mochila-trail-commute-18l'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Commute+18L'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Weekender+32L', 'Mochila Trail Weekender 32L vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'mochila-trail-weekender-32l'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Weekender+32L'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Botella+750ml', 'Botella Core Fit 750ml vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'botella-core-fit-750ml'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Botella+750ml'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Mat+Yoga', 'Mat de Yoga Core Fit vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'mat-yoga-core-fit'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Mat+Yoga'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Cinturon+Running', 'Cinturon Running Core Fit vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'cinturon-running-core-fit'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Cinturon+Running'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Jogger+Move', 'Jogger Patagonia Move vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'jogger-patagonia-move'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Jogger+Move'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Calza+Flex', 'Calza Patagonia Flex vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'calza-patagonia-flex'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Calza+Flex'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Andes+Go', 'Auriculares Andes Sound Go vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'auriculares-andes-sound-go'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Andes+Go'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Andes+Max', 'Auriculares Andes Sound Max vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'auriculares-andes-sound-max'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Andes+Max'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Nova+Street', 'Zapatilla Nova Street vista principal', TRUE, 1, NOW()
FROM productos p
WHERE p.slug = 'zapatilla-nova-street'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Nova+Street'
);

-- Imagenes secundarias para enriquecer la galeria de algunos productos
INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Nova+Sprint+Side', 'Zapatilla Nova Sprint vista lateral', FALSE, 2, NOW()
FROM productos p
WHERE p.slug = 'zapatilla-nova-sprint'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Nova+Sprint+Side'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Commute+18L+Open', 'Mochila Trail Commute 18L abierta', FALSE, 2, NOW()
FROM productos p
WHERE p.slug = 'mochila-trail-commute-18l'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Commute+18L+Open'
);

INSERT INTO producto_imagenes (producto_id, url, texto_alternativo, es_principal, orden, created_at)
SELECT p.id, 'https://placehold.co/800x800?text=Andes+Go+Case', 'Auriculares Andes Sound Go con estuche', FALSE, 2, NOW()
FROM productos p
WHERE p.slug = 'auriculares-andes-sound-go'
AND NOT EXISTS (
    SELECT 1 FROM producto_imagenes pi WHERE pi.producto_id = p.id AND pi.url = 'https://placehold.co/800x800?text=Andes+Go+Case'
);

-- ---------------------------------------------------------
-- Carritos de ejemplo
-- Se deja un carrito activo y uno abandonado
-- ---------------------------------------------------------
INSERT INTO carritos (usuario_id, estado, created_at, updated_at)
SELECT u.id, 'activo', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 hours'
FROM usuarios u
WHERE u.email = 'carla@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM carritos c WHERE c.usuario_id = u.id AND c.estado = 'activo'
);

INSERT INTO carritos (usuario_id, estado, created_at, updated_at)
SELECT u.id, 'abandonado', NOW() - INTERVAL '15 days', NOW() - INTERVAL '14 days'
FROM usuarios u
WHERE u.email = 'diego@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM carritos c WHERE c.usuario_id = u.id AND c.estado = 'abandonado'
);

-- ---------------------------------------------------------
-- Items de carrito
-- ---------------------------------------------------------
INSERT INTO carrito_items (carrito_id, producto_id, cantidad, precio_unitario_referencia, created_at, updated_at)
SELECT c.id, p.id, 1, p.precio, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 hours'
FROM carritos c
JOIN usuarios u ON u.id = c.usuario_id
JOIN productos p ON p.slug = 'zapatilla-nova-pace'
WHERE u.email = 'carla@tiendabootcamp.cl' AND c.estado = 'activo'
ON CONFLICT (carrito_id, producto_id) DO NOTHING;

INSERT INTO carrito_items (carrito_id, producto_id, cantidad, precio_unitario_referencia, created_at, updated_at)
SELECT c.id, p.id, 2, p.precio, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 hour'
FROM carritos c
JOIN usuarios u ON u.id = c.usuario_id
JOIN productos p ON p.slug = 'botella-core-fit-750ml'
WHERE u.email = 'carla@tiendabootcamp.cl' AND c.estado = 'activo'
ON CONFLICT (carrito_id, producto_id) DO NOTHING;

-- ---------------------------------------------------------
-- Ordenes de ejemplo
-- Sirven para poblar historial y para inferir "mas vendidos"
-- ---------------------------------------------------------
INSERT INTO ordenes (usuario_id, numero_orden, estado, subtotal, total, observaciones, created_at, updated_at)
SELECT u.id, 'ORD-20260325-0001', 'pagada', 85970, 85970, 'Compra inicial de Carla', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'
FROM usuarios u
WHERE u.email = 'carla@tiendabootcamp.cl'
ON CONFLICT (numero_orden) DO NOTHING;

INSERT INTO ordenes (usuario_id, numero_orden, estado, subtotal, total, observaciones, created_at, updated_at)
SELECT u.id, 'ORD-20260325-0002', 'entregada', 94970, 94970, 'Compra de accesorios y audio de Diego', NOW() - INTERVAL '7 days', NOW() - INTERVAL '4 days'
FROM usuarios u
WHERE u.email = 'diego@tiendabootcamp.cl'
ON CONFLICT (numero_orden) DO NOTHING;

INSERT INTO ordenes (usuario_id, numero_orden, estado, subtotal, total, observaciones, created_at, updated_at)
SELECT u.id, 'ORD-20260325-0003', 'enviada', 112970, 112970, 'Compra reciente de Fernanda', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day'
FROM usuarios u
WHERE u.email = 'fernanda@tiendabootcamp.cl'
ON CONFLICT (numero_orden) DO NOTHING;

-- ---------------------------------------------------------
-- Items de orden
-- Algunos productos se repiten para que puedan verse como
-- "mas vendidos" al agregarlos por cantidad.
-- ---------------------------------------------------------
INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 59990, 59990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'zapatilla-nova-sprint'
WHERE o.numero_orden = 'ORD-20260325-0001'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 2, 12990, 25980, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'botella-core-fit-750ml'
WHERE o.numero_orden = 'ORD-20260325-0001'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 39990, 39990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'auriculares-andes-sound-go'
WHERE o.numero_orden = 'ORD-20260325-0002'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 22990, 22990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'mat-yoga-core-fit'
WHERE o.numero_orden = 'ORD-20260325-0002'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 2, 14990, 29980, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'cinturon-running-core-fit'
WHERE o.numero_orden = 'ORD-20260325-0002'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 68990, 68990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'zapatilla-nova-pace'
WHERE o.numero_orden = 'ORD-20260325-0003'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 24990, 24990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'remera-urban-oversize'
WHERE o.numero_orden = 'ORD-20260325-0003'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

INSERT INTO orden_items (orden_id, producto_id, nombre_producto, sku_producto, cantidad, precio_unitario, subtotal, created_at)
SELECT o.id, p.id, p.nombre, p.sku, 1, 19990, 19990, o.created_at
FROM ordenes o
JOIN productos p ON p.slug = 'remera-urban-basic'
WHERE o.numero_orden = 'ORD-20260325-0003'
ON CONFLICT (orden_id, producto_id) DO NOTHING;

-- ---------------------------------------------------------
-- Testimonios de clientes
-- Cantidad solicitada: 4
-- ---------------------------------------------------------
INSERT INTO testimonios_clientes (
    usuario_id, titulo, contenido, calificacion,
    aprobado, destacado, created_at, updated_at
)
SELECT
    u.id,
    'Compra muy clara',
    'La navegacion fue simple y el carrito se entendio perfecto. Todo el flujo de compra resulto muy intuitivo.',
    5,
    TRUE,
    TRUE,
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '10 days'
FROM usuarios u
WHERE u.email = 'carla@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM testimonios_clientes t
    WHERE t.usuario_id = u.id AND t.titulo = 'Compra muy clara'
);

INSERT INTO testimonios_clientes (
    usuario_id, titulo, contenido, calificacion,
    aprobado, destacado, created_at, updated_at
)
SELECT
    u.id,
    'Buen catalogo',
    'Me gusto que las categorias y marcas estuvieran bien organizadas. Fue facil comparar productos.',
    4,
    TRUE,
    FALSE,
    NOW() - INTERVAL '8 days',
    NOW() - INTERVAL '8 days'
FROM usuarios u
WHERE u.email = 'diego@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM testimonios_clientes t
    WHERE t.usuario_id = u.id AND t.titulo = 'Buen catalogo'
);

INSERT INTO testimonios_clientes (
    usuario_id, titulo, contenido, calificacion,
    aprobado, destacado, created_at, updated_at
)
SELECT
    u.id,
    'Productos bien presentados',
    'Las imagenes y descripciones ayudan mucho a decidir. Se siente como una tienda bien pensada para practicar fullstack.',
    5,
    TRUE,
    TRUE,
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days'
FROM usuarios u
WHERE u.email = 'fernanda@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM testimonios_clientes t
    WHERE t.usuario_id = u.id AND t.titulo = 'Productos bien presentados'
);

INSERT INTO testimonios_clientes (
    usuario_id, titulo, contenido, calificacion,
    aprobado, destacado, created_at, updated_at
)
SELECT
    u.id,
    'Ideal para una tienda demo',
    'Los productos tienen datos coherentes y el historial de ordenes sirve muy bien para probar vistas del panel.',
    4,
    TRUE,
    FALSE,
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
FROM usuarios u
WHERE u.email = 'carla@tiendabootcamp.cl'
AND NOT EXISTS (
    SELECT 1 FROM testimonios_clientes t
    WHERE t.usuario_id = u.id AND t.titulo = 'Ideal para una tienda demo'
);
