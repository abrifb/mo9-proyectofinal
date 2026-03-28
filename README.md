# Ecommerce Fullstack Bootcamp

Proyecto final de bootcamp orientado a practicar un flujo completo de ecommerce con frontend renderizado en servidor, API REST, autenticacion, carrito, checkout transaccional y notificaciones por correo.

El objetivo de este repositorio es doble:

- servir como apoyo de clase para explicar arquitectura fullstack paso a paso,
- funcionar como proyecto de portafolio con una estructura profesional y entendible.

## 1. Descripcion del Proyecto

Este ecommerce demo permite:

- navegar una landing publica con productos destacados, categorias, testimonios y marcas,
- explorar un catalogo con filtros por categoria y marca,
- registrarse e iniciar sesion,
- validar el correo antes de comprar,
- gestionar un carrito,
- ejecutar un checkout simulado con transaccion en PostgreSQL,
- enviar correos de validacion y confirmacion.

El proyecto esta pensado para estudiantes, por eso combina buenas practicas reales con comentarios pedagogicos en el codigo.

## 2. Stack Tecnologico

### Backend

- Node.js
- Express
- PostgreSQL
- `pg` con `Pool`
- JWT para autenticacion
- `bcryptjs` para hash de contrasenas
- Resend para correos transaccionales

### Frontend

- Express Handlebars
- Bootstrap 5
- JavaScript del lado del cliente
- `fetch` para consumir la API

### Infraestructura y DX

- `dotenv` para variables de entorno
- `morgan` para logs HTTP
- `helmet` para cabeceras de seguridad
- `cors` para politicas de origen
- `nodemon` para desarrollo

## 3. Instalacion Paso a Paso

### Requisitos previos

- Node.js 18 o superior
- npm 9 o superior
- PostgreSQL 14 o superior

### Clonar o abrir el proyecto

```bash
cd /Users/fabo/Projects/proyecto-final-bootcamp
```

### Instalar dependencias

```bash
npm install
```

### Crear archivo de entorno

```bash
cp .env.example .env
```

### Levantar PostgreSQL local con Docker Compose

El proyecto ya incluye [docker-compose.yml](/Users/fabo/Projects/proyecto-final-bootcamp/docker-compose.yml) para levantar una instancia local de PostgreSQL compatible con el `DATABASE_URL` del `.env.example`.

```bash
docker compose up -d
```

Verificar estado:

```bash
docker compose ps
```

Detener contenedores:

```bash
docker compose down
```

Detener y borrar tambien el volumen de datos:

```bash
docker compose down -v
```

### Crear base de datos

Ejemplo desde PostgreSQL:

```sql
CREATE DATABASE ecommerce_bootcamp;
```

## 4. Configuracion de Variables de Entorno

Archivo base: [.env.example](/Users/fabo/Projects/proyecto-final-bootcamp/.env.example)

Variables principales:

- `PORT`: puerto del servidor Express
- `NODE_ENV`: entorno actual
- `DATABASE_URL`: cadena de conexion a PostgreSQL
- `JWT_SECRET`: secreto para firmar tokens
- `JWT_EXPIRES_IN`: tiempo de vida del JWT
- `EMAIL_VERIFICATION_TOKEN_TTL_MINUTES`: duracion del token de verificacion
- `CORS_ORIGIN`: origen permitido para frontend/API
- `MAIL_MODE`: `console` para desarrollo o `resend` para envio real
- `MAIL_FROM_NAME`: nombre remitente de correos
- `MAIL_FROM_EMAIL`: correo remitente
- `MAIL_ADMIN_EMAIL`: correo del administrador para avisos de compra
- `APP_BASE_URL`: URL publica de la app
- `RESEND_API_KEY`: API key de Resend para envio real

### Configuracion simple para desarrollo

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ecommerce_bootcamp
JWT_SECRET=super_secret_cambiar_en_desarrollo
JWT_EXPIRES_IN=1d
EMAIL_VERIFICATION_TOKEN_TTL_MINUTES=60
CORS_ORIGIN=http://localhost:3000
MAIL_MODE=console
MAIL_FROM_NAME=Orbit Market
MAIL_FROM_EMAIL=no-reply@orbitmarket.dev
MAIL_ADMIN_EMAIL=admin@orbitmarket.dev
APP_BASE_URL=http://localhost:3000
```

### Configuracion sugerida para produccion

```env
NODE_ENV=production
MAIL_MODE=resend
MAIL_FROM_NAME=Orbit Market
MAIL_FROM_EMAIL=no-reply@midominio.com
MAIL_ADMIN_EMAIL=admin@midominio.com
APP_BASE_URL=https://midominio.com
RESEND_API_KEY=re_xxxxxxxxx
```

## 5. Carga de Base de Datos y Seed

### Crear tablas

```bash
psql -d ecommerce_bootcamp -f /Users/fabo/Projects/proyecto-final-bootcamp/src/database/schema.sql
```

### Cargar datos iniciales

```bash
psql -d ecommerce_bootcamp -f /Users/fabo/Projects/proyecto-final-bootcamp/src/database/seeds.sql
```

Si usas la instancia levantada con Docker Compose, tambien puedes ejecutar:

```bash
docker exec -i ecommerce_bootcamp_postgres psql -U postgres -d ecommerce_bootcamp < src/database/schema.sql
docker exec -i ecommerce_bootcamp_postgres psql -U postgres -d ecommerce_bootcamp < src/database/seeds.sql
```

### Que incluye el seed

- 1 usuario administrador
- 3 usuarios clientes
- 6 categorias
- 6 marcas visibles en landing
- 15 productos
- imagenes de productos
- testimonios
- carritos y ordenes de ejemplo

## 6. Ejecucion en Desarrollo

### Levantar el servidor

```bash
npm run dev
```

### Verificar que la app este arriba

- Frontend web: [http://localhost:3000](http://localhost:3000)
- Healthcheck API: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)

### Scripts utiles

- `npm run dev`: desarrollo con recarga automatica
- `npm start`: arranque normal
- `npm run start:prod`: simulacion de entorno productivo
- `npm run check`: carga la app y valida imports base

## 7. Endpoints Principales

### Web

- `GET /`
- `GET /catalogo`
- `GET /productos/:slug`
- `GET /login`
- `GET /registro`
- `GET /carrito`
- `GET /checkout`
- `GET /confirmacion`

### API publica

- `GET /api/v1/health`
- `GET /api/v1/home`
- `GET /api/v1/products`
- `GET /api/v1/products/slug/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/brands`

### API autenticacion

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/verify-email/request`
- `GET /api/v1/auth/verify-email?token=...`

### API carrito y checkout

- `GET /api/v1/cart`
- `POST /api/v1/cart/items`
- `PATCH /api/v1/cart/items/:itemId`
- `DELETE /api/v1/cart/items/:itemId`
- `DELETE /api/v1/cart`
- `POST /api/v1/checkout`

## 8. Flujo Funcional Principal

### Registro

1. El usuario se registra desde `/registro` o `POST /api/v1/auth/register`.
2. El backend valida datos.
3. La contrasena se hashea con `bcryptjs`.
4. Se crea el usuario con `email_verificado = false`.
5. Se genera un token de verificacion.
6. Se envia un correo de validacion.

### Login

1. El usuario envía correo y contrasena.
2. El backend compara la contrasena hasheada.
3. Si es correcta, devuelve un JWT.
4. El frontend guarda el token en `localStorage`.

### Carrito

1. El usuario autenticado agrega productos al carrito.
2. El backend crea un carrito activo si no existe.
3. Se valida stock disponible.
4. Se recalculan totales en cada cambio.

### Checkout

1. El usuario debe estar autenticado.
2. El usuario debe tener correo validado.
3. El backend valida stock item por item.
4. Se crea la orden y sus items dentro de una transaccion.
5. Se descuenta stock.
6. Se vacia el carrito usado.
7. Se crea un carrito nuevo activo.
8. Se envian correos al cliente y al administrador.

## 9. Estructura de Carpetas

```text
proyecto-final-bootcamp/
├── docs/
├── public/
│   ├── css/
│   └── js/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── views/
│   │   ├── layouts/
│   │   ├── partials/
│   │   └── pages/
│   ├── mail/
│   │   └── templates/
│   └── database/
│       ├── schema.sql
│       └── seeds.sql
├── .env.example
├── package.json
└── README.md
```

### Lectura rapida de la estructura

- `controllers/`: reciben la request y devuelven la response
- `services/`: contienen la logica de negocio
- `routes/`: definen endpoints y middlewares por recurso
- `middlewares/`: autenticacion, autorizacion y validaciones
- `views/`: frontend con Handlebars
- `public/`: CSS y JavaScript cliente
- `mail/templates/`: plantillas HTML de correos
- `database/`: scripts SQL del modelo y seeds

## 10. Credenciales Demo

El seed crea estos usuarios:

- Administrador: `admin@tiendabootcamp.cl`
- Cliente 1: `carla@tiendabootcamp.cl`
- Cliente 2: `diego@tiendabootcamp.cl`
- Cliente 3: `fernanda@tiendabootcamp.cl`

### Importante

Los `password_hash` del seed son placeholders pedagogicos, no hashes reales de bcrypt listos para login.

Eso significa que:

- los correos demo si quedan cargados en base,
- pero para probar login real conviene crear usuarios nuevos desde `/registro`,
- o reemplazar esos hashes por hashes bcrypt validos si quieres cuentas demo funcionales.

## 11. Checklist de Pruebas Manuales

### Instalacion y arranque

- [ ] `npm install` ejecuta sin errores
- [ ] `.env` existe y apunta a una base valida
- [ ] `schema.sql` corre correctamente
- [ ] `seeds.sql` corre correctamente
- [ ] `npm run dev` levanta el servidor
- [ ] `GET /api/v1/health` responde `200`

### Landing y catalogo

- [ ] `/` carga hero, carrusel, destacados, categorias, testimonios y marcas
- [ ] `/catalogo` lista productos
- [ ] la busqueda por texto devuelve resultados
- [ ] los filtros por categoria y marca funcionan
- [ ] el ordenamiento cambia el listado
- [ ] `/productos/:slug` muestra detalle e imagenes

### Registro y autenticacion

- [ ] un usuario nuevo puede registrarse
- [ ] el backend devuelve token de verificacion en desarrollo
- [ ] `GET /api/v1/auth/verify-email?token=...` valida el correo
- [ ] el usuario puede hacer login con su cuenta recien creada
- [ ] `/api/v1/auth/me` devuelve el perfil autenticado

### Carrito

- [ ] un usuario autenticado puede agregar productos
- [ ] el carrito muestra items, cantidades y total
- [ ] actualizar cantidad recalcula subtotal y total
- [ ] eliminar item funciona
- [ ] vaciar carrito funciona

### Checkout

- [ ] checkout sin login debe fallar
- [ ] checkout sin correo validado debe fallar
- [ ] checkout con carrito vacio debe fallar
- [ ] checkout con correo validado debe crear orden
- [ ] checkout debe descontar stock
- [ ] checkout debe vaciar el carrito convertido
- [ ] checkout debe crear un nuevo carrito activo
- [ ] debe mostrarse la pagina de confirmacion

### Correos

- [ ] registro genera correo de validacion
- [ ] checkout genera correo al cliente
- [ ] checkout genera correo al administrador
- [ ] en desarrollo, los correos se imprimen en consola si `MAIL_MODE=console`

## 12. Documentacion Complementaria

Dentro de [docs/](/Users/fabo/Projects/proyecto-final-bootcamp/docs) ya quedaron materiales de apoyo adicionales:

- alcance funcional y tecnico
- modelo relacional
- DER
- especificacion REST
- modulo de autenticacion
- modulo de carrito y checkout
- sistema de correos

## 13. Valor Pedagogico del Proyecto

Este repositorio sirve especialmente para explicar:

- separacion entre rutas, controladores y servicios,
- uso de `pg` con prepared statements,
- autenticacion con JWT,
- flujo de verificacion de correo,
- manejo de carrito y checkout transaccional,
- renderizado con Handlebars,
- consumo de API con `fetch`,
- configuracion por variables de entorno.

## 14. Proximos Pasos Sugeridos

- agregar panel admin para CRUD de productos
- incorporar recuperacion de contrasena
- sumar pruebas automatizadas
- integrar pasarela de pago simulada o real
- desplegar en Render, Railway o similar

## 15. Portafolio

Si usas este proyecto como portafolio, conviene destacar:

- que tiene backend y frontend integrados,
- que implementa autenticacion y correo,
- que usa PostgreSQL con modelo relacional real,
- que el checkout es transaccional,
- que tiene documentacion tecnica y funcional.
