const throwBrainTreeError = (errorResponse) => {
  const deepErrors = errorResponse.errors.deepErrors();
  if (deepErrors.length > 0)
    throw { errors: deepErrors, errorType: "BrainTreeError" };
  else {
    throw {
      errors: [
        {
          message: errorResponse.message,
          code: "0000",
          attribute: "Payment Transaction Error",
        },
      ],
      errorType: "BrainTreeError",
    };
  }
};

module.exports = {
  throwBrainTreeError,
};
