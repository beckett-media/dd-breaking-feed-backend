const Joi = require("joi").extend(require("@joi/date"));
Joi.objectId = require("joi-objectid")(Joi);
const { stringConstants } = require("../util/constants");
const { s3ImageFileCheck } = require("./custom.validation");

const joiUserSchema = {
  username: Joi.string()
    .min(5)
    .message("username should have a minimum length of 5")
    .max(20)
    .message("username should have a maximum length of 20")
    .pattern(/^(?![_.])/)
    .message("_ or . can't be at the start of a username (e.g _test , .test)")
    .pattern(/[^._]$/)
    .message("_ or . can't be at the end of a username (e.g test_  , test.)")
    .pattern(/^(?!.*[_.]{2})/)
    .message(
      "_ or . can't be used multiple times in a row (e.g test__user, test_.user)"
    )
    .pattern(/^[a-zA-Z0-9._]+(?<![_.])$/)
    .message(
      "username must contain alphabets (a-z), numbers (1-9), special characters ( . _ ) and cannot start or end with _ or ."
    ),
  email: Joi.string().email().max(255),
  firstName: Joi.string()
    .min(2)
    .pattern(/^[a-zA-Z ]*$/)
    .message("Only alphabets and spaces are allowed in first name")
    .max(255),
  lastName: Joi.string()
    .min(2)
    .pattern(/^[a-zA-Z ]*$/)
    .message("Only alphabets and spaces are allowed in first name")
    .max(255),
  profilePicture: Joi.string().custom(s3ImageFileCheck).required(),
  gender: Joi.string()
    .allow(null)
    .allow("")
    .valid(...Object.values(stringConstants.GENDER)),
  sportsInterest: Joi.array().items(
    Joi.string().valid(...Object.values(stringConstants.sportsCategories))
  ),
  brainTreeId: Joi.string(),
};

const valRegisterRequest = {
  body: Joi.object().keys({
    firstName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in first name")
      .max(255)
      .required(),
    lastName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in last name")
      .max(255)
      .required(),
    email: Joi.string().email().required().min(5).max(255),
    password: Joi.string().required().min(6).max(255),
    osType: Joi.string()
      .valid(
        stringConstants.osType.ANDROID,
        stringConstants.osType.iOS,
        stringConstants.osType.LINUX,
        stringConstants.osType.MAC_OS,
        stringConstants.osType.WINDOWS
      )
      .required(),
    deviceToken: Joi.string().required(),
    claimStoreId: Joi.string(),
  }),
};

const valUsernameRequest = {
  body: Joi.object()
    .keys(joiUserSchema)
    .fork(["username"], (schema) => schema.required()),
};

const valSignInRequest = {
  body: Joi.object().keys({
    email: Joi.string().email().required().min(5).max(255),
    password: Joi.string().required().min(6).max(1024),
    osType: Joi.string()
      .valid(
        stringConstants.osType.ANDROID,
        stringConstants.osType.iOS,
        stringConstants.osType.LINUX,
        stringConstants.osType.MAC_OS,
        stringConstants.osType.WINDOWS
      )
      .required(),
    deviceToken: Joi.string().required(),
  }),
};

const valChangePasswordRequest = {
  body: Joi.object().keys({
    newPassword: Joi.string().required().min(6).max(255),
    oldPassword: Joi.string().required().min(6).max(255),
  }),
};

const valForgotPasswordRequest = {
  body: Joi.object().keys({
    newPassword: Joi.string().required().min(6).max(255),
    email: Joi.string().required(),
  }),
};

const valVerifyOtp = {
  body: Joi.object().keys({
    email: Joi.string().required(),
    otp: Joi.string().required().min(6),
  }),
};

const valUserInfoUpdate = {
  body: Joi.object()
    .keys(joiUserSchema)
    .fork(
      [
        "username",
        "firstName",
        "lastName",
        "profilePicture",
        "gender",
        "sportsInterest",
      ],
      (schema) => schema
    )
    .min(1),
};

module.exports = {
  valRegisterRequest,
  valUsernameRequest,
  valSignInRequest,
  valChangePasswordRequest,
  valForgotPasswordRequest,
  valVerifyOtp,
  valUserInfoUpdate,
};
