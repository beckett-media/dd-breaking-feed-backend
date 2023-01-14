const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const moment = require("moment");
const mongoose_delete = require("mongoose-delete");
const uniqueValidator = require("mongoose-unique-validator");

const { stringConstants } = require("../util/constants");
const {
  breakingSellerSchema,
  userMobileSchema,
} = require("./breakingFeed/userSubDoc.model");

const userSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      auto: true,
    },
    firstName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 255,
      match: /^[a-zA-Z ]*$/,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 255,
      match: /^[a-zA-Z ]*$/,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      minlength: 5,
      maxlength: 255,
      trim: true,
      lowercase: true,
      index: {
        unique: true,
        partialFilterExpression: { deleted: false },
      },
    },
    password: {
      type: String,
      minlength: 6,
      maxlength: 1024,
    },
    profilePicture: {
      type: String,
    },
    username: {
      type: String,
      minlength: 5,
      maxlength: 20,
      lowercase: true,
      validate: stringConstants.USERNAME_REGEX_VALIDATION,
      index: {
        unique: true,
        partialFilterExpression: { deleted: false },
      },
      sparse: true,
    },
    role: {
      type: String,
      enum: [stringConstants.role.ADMIN, stringConstants.role.USER],
      default: stringConstants.role.USER,
    },
    deviceTokens: [
      {
        type: String,
      },
    ],
    refreshToken: {
      type: String,
    },
    brainTreeId: {
      type: String,
    },
    appleId: {
      type: String,
    },
    googleId: {
      type: String,
    },
    facebookId: {
      type: String,
    },
    twitterId: {
      type: String,
    },
    isComplete: {
      type: Boolean,
      default: false,
    },
    settings: {
      notifications: {
        type: Boolean,
        default: true,
      },
    },
    metadata: {
      signupType: {
        type: String,
        enum: [
          stringConstants.signupType.EBAY,
          stringConstants.signupType.APPLE,
          stringConstants.signupType.GOOGLE,
          stringConstants.signupType.FACEBOOK,
          stringConstants.signupType.TWITTER,
          stringConstants.signupType.IN_APP,
        ],
        default: stringConstants.signupType.IN_APP,
      },
      osType: {
        type: String,
        enum: [
          stringConstants.osType.ANDROID,
          stringConstants.osType.iOS,
          stringConstants.osType.MAC_OS,
          stringConstants.osType.WINDOWS,
          stringConstants.osType.LINUX,
        ],
      },
    },
    otp: {
      type: Number,
    },
    isOTPVerified: {
      type: Boolean,
      default: false,
    },
    gender: {
      type: String,
      enum: [...Object.values(stringConstants.GENDER), "", null],
      default: null,
    },
    mobile: {
      type: userMobileSchema,
      _id: false,
    },
    dateOfBirth: {
      type: Date,
    },
    sportsInterest: [
      {
        type: String,
        enum: Object.values(stringConstants.sportsCategories),
      },
    ],
    breakingSeller: {
      type: breakingSellerSchema,
    },
  },
  { timestamps: true, versionKey: false }
);

userSchema.post("save", async function (doc) {});

/**
 * Schema method to generate auth token for user
 */
userSchema.methods.generateAuthToken = function () {
  const token = jwt.sign(
    { _id: this._id, role: this.role },
    process.env.JWT_PRIATE_KEY,
    { expiresIn: "30d" }
  );
  return {
    token,
    expiry: moment.utc(moment(Date.now()).add(30, "days")).format(),
  };
};

/**
 * Schema method to generate refresh token for user
 */
userSchema.methods.generateRefreshToken = function () {
  const refreshToken = jwt.sign(
    { _id: this._id },
    process.env.JWT_REFRESH_KEY,
    { expiresIn: "30d" }
  );
  return {
    token: refreshToken,
    expiry: moment.utc(moment(Date.now()).add(30, "days")).format(),
  };
};

/**
 * Schema method to get basic user info
 */
userSchema.methods.getUserBasicInfo = function () {
  const id = this._id || null;
  const firstName = this.firstName || null;
  const lastName = this.lastName || null;
  const email = this.email || null;
  const profilePicture = this.profilePicture || null;
  const username = this.username || null;
  const gender = this.gender || null;
  const mobile = this.mobile || null;
  const signupType = this.metadata.signupType || null;
  const sportsInterest = this.sportsInterest || null;

  return {
    id,
    firstName,
    lastName,
    email,
    profilePicture,
    username,
    signupType,
    gender,
    mobile,
    sportsInterest,
  };
};

userSchema.methods.getUserBasicPublicInfo = function () {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    profilePicture: this.profilePicture,
    username: this.username,
  };
};

/**
 * Schema method to get user details
 */
userSchema.methods.getUserDetails = function () {
  const id = this._id || null;
  const firstName = this.firstName || null;
  const lastName = this.lastName || null;
  const email = this.email || null;
  const profilePicture = this.profilePicture || null;
  const username = this.username || null;
  const role = this.role || null;
  const settings = this.settings || null;
  const signupType = this.metadata.signupType || null;
  const gender = this.gender || null;
  const mobile = this.mobile || null;
  const sportsInterest = this.sportsInterest || null;
  const breakingSeller = this.breakingSeller || null;
  const dateOfBirth = this.dateOfBirth || null;

  return {
    id: id,
    firstName,
    lastName,
    email: email,
    profilePicture: profilePicture,
    username: username,
    role: role,
    settings: settings,
    signupType: signupType,
    gender,
    mobile,
    sportsInterest,
    breakingSeller,
    dateOfBirth,
  };
};

/**
 * Checks to see if user basic info is complete
 */
userSchema.methods.isBasicInfoCompleted = function () {
  return (
    !!this.firstName &&
    !!this.lastName &&
    !!this.email &&
    !!this.profilePicture &&
    !!this.username
  );
};

/**
 * Schema function to add token to user's token array
 * Only adds token if it does not already exists
 */
userSchema.methods.addDeviceToken = function (deviceToken) {
  if (this.deviceTokens.indexOf(deviceToken) === -1) {
    this.deviceTokens.push(deviceToken);
  }
  return this.deviceTokens;
};

/**
 * Removes device token from user's device token array
 */
userSchema.methods.removeToken = function (deviceToken) {
  const index = this.deviceTokens.indexOf(deviceToken);
  if (index > -1) {
    this.deviceTokens.splice(index, 1);
  }
};

userSchema.plugin(uniqueValidator);
userSchema.plugin(mongoose_delete, { deletedAt: true, overrideMethods: true });

const User = mongoose.model(
  stringConstants.collectionNames.USER_COLLECTION,
  userSchema
);

module.exports.User = User;
