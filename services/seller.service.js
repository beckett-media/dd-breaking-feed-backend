const userService = require("./user.service");
const ApiError = require("../util/ApiError");
const { stringConstants } = require("../util/constants");
const { breakingFeedRules } = require("../util/constants/breakingFeedRules");
const { errorObjects } = require("../util/errorObjects");

const getSellerSignupRules = async () => {
  return breakingFeedRules.sellerSignupRules;
};

const sellerVerification = async (user, requestBody) => {
  if (user.breakingSeller) {
    let userIds = [];
    if (user.breakingSeller.idVerifications)
      userIds = user.breakingSeller.idVerifications.filter(
        (ids) => ids.verificationType !== requestBody.verificationType
      );
    userIds.unshift(requestBody);
    user.breakingSeller.idVerifications = userIds;
    // user.breakingSeller.verificationStatus =
    //   stringConstants.buyerVerificationProcess.NOT_APPLIED;
  } else {
    const userIds = [requestBody];
    user.breakingSeller = {
      idVerifications: userIds,
      // verificationStatus: stringConstants.buyerVerificationProcess.NOT_APPLIED,
    };
  }
  const updatedUser = await user.save();
  return {
    verificationStatus: updatedUser.breakingSeller.verificationStatus,
    idVerifications: updatedUser.breakingSeller.idVerifications,
  };
};

const updateStatus = async (userId, status) => {
  const user = await userService.findUserById(userId);
  user.breakingSeller.verificationStatus.status = status;
  const updatedUser = await user.save();
  return updatedUser.breakingSeller.verificationStatus;
};

const addSellerReturnAddress = async (user, requestBody) => {
  if (user.breakingSeller) {
    user.breakingSeller.returnAddress = requestBody;
  } else {
    user.breakingSeller = {
      returnAddress: requestBody,
    };
  }
  await user.save();
};

const addAdditionalInfo = async (user, requestBody) => {
  user.dateOfBirth = requestBody.dateOfBirth;
  if (user.breakingSeller) {
    user.breakingSeller.additionalInfo = requestBody;
  } else {
    user.breakingSeller = {
      additionalInfo: requestBody,
    };
  }
  await user.save();
  await applyForVerification(user);
};

const applyForVerification = async (user) => {
  checkSellerRequirments(user.breakingSeller);
  user.breakingSeller.verificationStatus.status =
    stringConstants.sellerVerificationProcess.APPLIED;
  await user.save();
};

const addSellerBankAccount = async (user, requestBody) => {
  if (user.breakingSeller) {
    user.breakingSeller.bankAccount = requestBody;
  } else {
    user.breakingSeller = {
      bankAccount: requestBody,
    };
  }
  await user.save();
};

const checkSellerRequirments = (breakingSeller) => {
  if (breakingSeller.idVerifications.length === 0) {
    throw new ApiError(
      400,
      "Please submit ID verification step",
      errorObjects.MISSING_FIELDS_FOR_SELLER_VERIFICATION
    );
  }
  if (!breakingSeller.returnAddress) {
    throw new ApiError(
      400,
      "Please submit return address step",
      errorObjects.MISSING_FIELDS_FOR_SELLER_VERIFICATION
    );
  }
  if (!breakingSeller.additionalInfo) {
    throw new ApiError(
      400,
      "Please submit additional info step",
      errorObjects.MISSING_FIELDS_FOR_SELLER_VERIFICATION
    );
  }
  if (!breakingSeller.bankAccount) {
    throw new ApiError(
      400,
      "Please submit bank account step",
      errorObjects.MISSING_FIELDS_FOR_SELLER_VERIFICATION
    );
  }
};

module.exports = {
  getSellerSignupRules,
  sellerVerification,
  updateStatus,
  addSellerReturnAddress,
  addAdditionalInfo,
  addSellerBankAccount,
};
