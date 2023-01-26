const Joi = require("joi").extend(require("@joi/date"));
Joi.objectId = require("joi-objectid")(Joi);
const { stringConstants } = require("../util/constants");
const dayjs = require("dayjs");
const {
  s3PhotoOrVideoFileCheck,
  s3ImageFileCheck,
} = require("./custom.validation");

const sellerVerification = {
  body: Joi.object({
    verificationType: Joi.string()
      .valid(...Object.values(stringConstants.buyerVerificationType))
      .required(),
    frontOfID: Joi.string().custom(s3ImageFileCheck).required(),
    backOfID: Joi.string().custom(s3ImageFileCheck).required(),
  }),
};

const addSellerReturnAddress = {
  body: Joi.object({
    firstName: Joi.string().required().min(1).max(255),
    lastName: Joi.string().required().min(1).max(255),
    streetAddress1: Joi.string().required().min(1).max(250),
    streetAddress2: Joi.string().allow("").min(1).max(250),
    city: Joi.string().required().min(1).max(50),
    state: Joi.string().required().min(1).max(50),
    country: Joi.string().required().min(1).max(50),
    zipcode: Joi.string().required().min(1).max(10),
  }),
};

const addAdditionalInfo = {
  body: Joi.object({
    dateOfBirth: Joi.date()
      .format("YYYY-MM-DD")
      .iso()
      .less(dayjs())
      .message("Date of birth must be in past.")
      .required(),
    estimatedInventoryValue: Joi.string().required().max(50),
    einNumber: Joi.string().allow("").min(1).max(250),
    inventoryPhotoVideoUrl: Joi.string()
      .required()
      .custom(s3PhotoOrVideoFileCheck)
      .min(1)
      .max(350),
    whenGoLive: Joi.string().required().min(1).max(100),
    biggestSellingSocialPlatform: Joi.object({
      type: Joi.string().allow("").min(1).max(50),
      link: Joi.string().allow("").min(1).max(255),
    }),
    biggestSellingPlatform: Joi.string().allow("").min(1).max(50),
    lastNintyDaysSale: Joi.string().allow("").min(1).max(50),
    extraInfo: Joi.string().allow("").min(1).max(1000),
    howDidYouHearAboutUs: Joi.string().min(1).max(100).allow(""),
  }),
};
const sellerVerificationStatusChange = {
  body: Joi.object({
    status: Joi.string()
      .valid(...Object.values(stringConstants.sellerVerificationProcess))
      .required(),
  }),
};

const addSellerBankAccount = {
  body: Joi.object({
    accountHolderName: Joi.string().required().min(1).max(255),
    accountNumber: Joi.string().required().min(1).max(255),
    routingNumber: Joi.string().required().min(1).max(255),
    accountType: Joi.string()
      .valid("checking", "savings")
      .required("Account type is required"),
  }),
};

module.exports = {
  sellerVerification,
  addSellerReturnAddress,
  addAdditionalInfo,
  sellerVerificationStatusChange,
  addSellerBankAccount,
};
