const errorHandler = (err, req, res, next) => {
  console.error('API Error Stack:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { error: err.toString(), stack: err.stack })
  });
};

module.exports = errorHandler;
