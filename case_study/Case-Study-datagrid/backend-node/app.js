// Builds and exports the Express app WITHOUT starting it (server.js does that),
// so tests can import the app directly.
const express = require('express');
const { notFound, errorHandler } = require('./middlewares/errorHandlers');

const app = express();

app.use(express.json());

app.use('/', require('./routes/hello'));
app.use('/api', require('./routes'));

// Must come after all routes.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
