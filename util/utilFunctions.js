const createResObject = (success, object = {}, message, error) => {
  if (error) {
    return {
      success,
      data: object,
      message,
      error,
    };
  }
  return {
    success,
    data: object,
    message,
  };
};

module.exports.CreateResObject = createResObject;

module.exports.ErrorResponse = (
  res,
  errorObject,
  errorMessage,
  code = 500,
  response = {}
) =>
  res
    .status(code)
    .send(createResObject(false, response, errorMessage, errorObject));

module.exports.generate = (n) => {
  var add = 1,
    max = 12 - add;
  if (n > max) {
    return generate(max) + generate(n - max);
  }
  max = Math.pow(10, n + add);
  var min = max / 10; // Math.pow(10, n) basically
  var number = Math.floor(Math.random() * (max - min + 1)) + min;
  return ('' + number).substring(add);
};
