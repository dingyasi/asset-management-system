const success = (res, data = null, message = 'success') => {
  res.json({
    code: 200,
    message,
    data
  });
};

const error = (res, message = 'error', code = 500, statusCode = 500) => {
  res.status(statusCode).json({
    code,
    message,
    data: null
  });
};

const badRequest = (res, message = '参数错误') => {
  error(res, message, 400, 400);
};

module.exports = {
  success,
  error,
  badRequest
};
