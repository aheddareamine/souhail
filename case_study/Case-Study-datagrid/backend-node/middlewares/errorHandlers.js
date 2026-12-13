// 404 for any route nothing else matched.
const notFound = (req, res) => {
  res.status(404).json({ error: { message: `Route ${req.method} ${req.originalUrl} not found` } });
};

// Central error handler: one consistent JSON error shape, no stack traces leaked in production.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: {
      message: status === 500 ? 'Internal server error' : err.message,
      ...(process.env.NODE_ENV !== 'production' && { details: err.message }),
    },
  });
};

module.exports = { notFound, errorHandler };
