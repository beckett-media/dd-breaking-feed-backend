const mongoose = require("mongoose");
const { stringConstants } = require("../../util/constants");

const breakingFeedVerificationScheema = new mongoose.Schema({
  verificationType: {
    type: String,
    enum: Object.values(stringConstants.buyerVerificationType),
    required: true,
  },
  frontOfID: {
    type: String,
    required: true,
  },
  backOfID: {
    type: String,
    required: true,
  },
});

const breakingFeedSellerAddressScheema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  streetAddress1: {
    type: String,
    required: true,
  },
  streetAddress2: {
    type: String,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zipcode: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    required: true,
  },
});

const biggestSellingSocialPlatformScheema = new mongoose.Schema({
  type: {
    type: String,
  },
  link: {
    type: String,
  },
  _id: false,
});

const bankAccountSeller = new mongoose.Schema({
  _id: false,
  accountHolderName: {
    type: String,
    required: true,
  },
  accountNumber: {
    type: String,
    required: true,
  },
  routingNumber: {
    type: String,
    required: true,
  },
  accountType: {
    type: String,
    required: true,
  },
});

const breakingFeedSellerAdditionalInfo = new mongoose.Schema({
  biggestSellingSocialPlatform: biggestSellingSocialPlatformScheema,
  biggestSellingPlatform: {
    type: String,
  },
  einNumber: {
    type: String,
  },
  estimatedInventoryValue: {
    type: String,
    required: true,
  },
  inventoryPhotoVideoUrl: {
    type: String,
    required: true,
  },
  whenGoLive: {
    type: String,
    required: true,
  },
  lastNintyDaysSale: {
    type: String,
  },
  extraInfo: {
    type: String,
  },
  howDidYouHearAboutUs: {
    type: String,
  },
});

const breakingSellerVerificationStatusScheema = new mongoose.Schema({
  status: {
    type: String,
    enum: [...Object.values(stringConstants.sellerVerificationProcess)],
    default: stringConstants.sellerVerificationProcess.NOT_APPLIED,
  },
  notes: {
    type: String,
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  _id: false,
});

const breakingSellerSchema = new mongoose.Schema({
  verificationStatus: {
    type: breakingSellerVerificationStatusScheema,
    default: () => ({}),
  },
  returnAddress: breakingFeedSellerAddressScheema,
  idVerifications: [breakingFeedVerificationScheema],
  additionalInfo: breakingFeedSellerAdditionalInfo,
  bankAccount: bankAccountSeller,
});

const userMobileSchema = new mongoose.Schema({
  countryCode: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  isMobileNoVerified: {
    type: Boolean,
    default: false,
  },
});

module.exports = {
  breakingSellerSchema,
  userMobileSchema,
};
