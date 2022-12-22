const Joi = require("joi").extend(require("@joi/date"));
Joi.objectId = require("joi-objectid")(Joi);
const { stringConstants } = require("../util/constants");

const valVerifySmsOtp = {
  body: Joi.object({
    otp: Joi.string().required().min(6),
    mobile: {
      countryCode: Joi.string().required(),
      phoneNumber: Joi.string().required(),
    },
  }),
};

const sendVerifySmsOtp = {
  body: Joi.object({
    countryCode: Joi.string().required(),
    phoneNumber: Joi.string().required(),
  }),
};

const valSignInRequest = {
  body: Joi.object({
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

const signInWithTwitter = {
  body: Joi.object({
    token: Joi.string().required(),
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
    firstName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in first name")
      .max(255)
      .required(),
    lastName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in first name")
      .max(255)
      .required(),
    email: Joi.string().required(),
    twitterId: Joi.string().required(),
  }),
};

const signInWithFacebook = {
  body: Joi.object({
    token: Joi.string().required(),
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
    email: Joi.string().required(),
  }),
};

const signInWithGoogle = {
  body: Joi.object({
    token: Joi.string().required(),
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

const signInWithEbay = {
  body: Joi.object({
    firstName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in first name")
      .max(255)
      .required(),
    lastName: Joi.string()
      .min(2)
      .pattern(/^[a-zA-Z ]*$/)
      .message("Only alphabets and spaces are allowed in first name")
      .max(255)
      .required(),
    email: Joi.string().email().required().min(5).max(255),
    accountType: Joi.string()
      .valid(
        stringConstants.ebayAccType.BUSINESS_ACCOUNT,
        stringConstants.ebayAccType.INDIVIDUAL_ACCOUNT
      )
      .required(),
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

const signOut = {
  body: Joi.object({
    deviceToken: Joi.string().required(),
  }),
};

module.exports = {
  valVerifySmsOtp,
  sendVerifySmsOtp,
  valSignInRequest,
  signInWithTwitter,
  signInWithFacebook,
  signInWithGoogle,
  signInWithEbay,
  signOut,
};
