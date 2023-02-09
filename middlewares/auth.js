const jwt = require("jsonwebtoken");
const logger = require("../config/logger");
const { createResObject } = require("../util/utilFunctions");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const { User } = require("../mongoose-models/user.model");
const brainTreeService = require("../services/brainTree.service");

module.exports = async (req, res, next, options = {}) => {
  const token = req.header(stringConstants.AUTH_TOKEN_STRING);
  if (!token) {
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.NO_AUTH_TOKEN_FOUND,
          errorObjects.NO_AUTH_TOKEN_FOUND
        )
      );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_PRIATE_KEY);
    const role = decoded.role;
    // Check if user exists in the database, if not return from here itself
    const user = await User.findById(decoded._id);
    if (!user)
      return res
        .status(404)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ID_DOEST_NOT_EXISTS,
            errorObjects.USER_ID_DOEST_NOT_EXISTS
          )
        );
    if (options.checkUserName) {
      if (!user.username)
        return res
          .status(400)
          .send(
            createResObject(
              false,
              {},
              stringConstants.USERNAME_REQUIRED,
              errorObjects.USERNAME_REQUIRED
            )
          );

      if (options.checkSellerVerification) {
        if (
          !user.breakingSeller ||
          user.breakingSeller.verificationStatus.status !==
            stringConstants.sellerVerificationProcess.VERIFIED
        )
          return res
            .status(403)
            .send(
              createResObject(
                false,
                {},
                stringConstants.SELLER_VERIFICATION_REQUIRED,
                errorObjects.SELLER_VERIFICATION_REQUIRED
              )
            );
      }
      if (options.checkPaymentMethod) {
        const paymentMethodExist = await brainTreeService.isPaymentMethodExist(
          user.id
        );
        if (!paymentMethodExist)
          return res
            .status(403)
            .send(
              createResObject(
                false,
                {},
                stringConstants.PAYMENT_METHOD_REQUIRED,
                errorObjects.PAYMENT_METHOD_REQUIRED
              )
            );
      }
    }

    req.user = user;
    return next();
  } catch (ex) {
    logger.error(ex);
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.INVALID_OR_TOKEN_EXPIRED,
          errorObjects.INVALID_OR_TOKEN_EXPIRED
        )
      );
  }
};
