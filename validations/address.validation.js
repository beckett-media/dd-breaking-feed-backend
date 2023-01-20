const Joi = require("joi").extend(require("@joi/date"));
Joi.objectId = require("joi-objectid")(Joi);

const baseAddress = {
  firstName: Joi.string().min(1).max(255),
  lastName: Joi.string().min(1).max(255),
  countryCode: Joi.string().pattern(/^(\+?\d{1,3}|\d{1,4})$/),
  mobile: Joi.string()
    .min(4)
    .max(15)
    .pattern(/^[0-9]*$/)
    .messages({
      "string.base": `"mobile" should be a type of 'text'`,
      "string.empty": `"mobile" cannot be an empty field`,
      "string.min": `"mobile" should have a minimum length of {#limit}`,
      "any.required": `"mobile" is a required field`,
      "string.pattern.base": `"mobile" must conatin only numbers`,
    }),
  streetAddress: Joi.string().min(1).max(250),
  streetAddress2: Joi.string().allow("").max(250),
  city: Joi.string().min(1).max(250),
  state: Joi.string().min(1).max(250),
  zipcode: Joi.string().min(1).max(250),
  isDefaultAddress: Joi.boolean(),
  country: Joi.string().min(1).max(70),
};

const valAddress = {
  body: Joi.object()
    .keys(baseAddress)
    .fork(
      [
        "firstName",
        "lastName",
        "countryCode",
        "mobile",
        "streetAddress",
        "city",
        "state",
        "zipcode",
        "country"
      ],
      (schema) => schema.required()
    )
    .optional("isDefaultAddress", "streetAddress2"),
};

const valAddressUpdate = {
  body: Joi.object()
    .keys(baseAddress)
    .fork(
      [
        "firstName",
        "lastName",
        "countryCode",
        "mobile",
        "streetAddress",
        "city",
        "state",
        "zipcode",
        "country"
      ],
      (schema) => schema.required()
    )
    .optional("streetAddress2"),
};

module.exports = {
  valAddress,
  valAddressUpdate,
};
