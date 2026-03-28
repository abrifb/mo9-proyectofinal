const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { engine } = require('express-handlebars');

const env = require('./config/env');
const apiV1Router = require('./routes');
const webRouter = require('./routes/web.routes');
const notFoundHandler = require('./middlewares/notFoundHandler');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
      assetVersion() {
        return '20260325-frontend-1';
      },
      eq(left, right) {
        return left === right;
      },
      year() {
        return new Date().getFullYear();
      }
    }
  })
);
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Helmet agrega cabeceras HTTP de seguridad recomendadas.
// Es una capa simple pero muy util para cualquier API moderna.
app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

// CORS controla desde que origenes permitimos consumir la API.
// Para bootcamp dejamos una configuracion clara y facil de ajustar.
app.use(
  cors({
    origin: env.corsOrigin
  })
);

// Express puede convertir automaticamente el body JSON en un objeto JS.
// Esto evita tener que parsear manualmente cada request.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), 'public')));

// Morgan registra las peticiones HTTP en consola.
// Es muy util para depurar que ruta se ejecuto y con que estado respondio.
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

// Las rutas web renderizan vistas Handlebars para la parte visual.
app.use('/', webRouter);

// Prefijo versionado de la API.
// Esto ayuda a evolucionar el backend sin romper clientes antiguos.
app.use('/api/v1', apiV1Router);

// Si ninguna ruta coincidio, respondemos con un 404 centralizado.
app.use(notFoundHandler);

// El middleware de errores debe ir al final.
// Express reconoce este middleware porque recibe 4 parametros.
app.use(errorHandler);

module.exports = app;
