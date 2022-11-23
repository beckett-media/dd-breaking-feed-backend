const httpStatus = require("http-status");
const Joi = require("joi");
const pick = require("../util/pick");
const { ErrorResponse } = require("../util/utilFunctions");

const validate = (schema) => (req, res, next) => {
  const validSchema = pick(schema, ["params", "query", "body"]);
  const object = pick(req, Object.keys(validSchema));
  const { value, error } = Joi.compile(validSchema)
    .prefs({ errors: { label: "key" }, abortEarly: false })
    .validate(object);

  if (error) {
    const errorMessage = error.details
      .map((details) => details.message)
      .join(", ");
    const errorObject = {
      errorCode: httpStatus.BAD_REQUEST,
      errorSubCode: "MISSING_PARAMS",
      errorMessage: errorMessage,
    };
    return next(
      ErrorResponse(res, errorObject, errorMessage, httpStatus.BAD_REQUEST)
    );
  }
  // Object.assign(req, value);
};

module.exports = validate;
