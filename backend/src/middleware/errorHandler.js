module.exports = (err, req, res, next) => {
  console.error(err);
  const status = err.status || (err.code && err.code.startsWith('LIMIT_') ? 400 : 500);
  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
};
