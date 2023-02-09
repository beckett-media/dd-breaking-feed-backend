const auth = require("./auth");

const authPlusVerifyUserName = (req, res, next) => {
  auth(req, res, next, { checkUserName: true });
};

const authPlusVerifySellerVerification = (req, res, next) => {
  auth(req, res, next, { checkUserName: true, checkSellerVerification: true });
};

const authPlusVerifyPaymentMethod = (req, res, next) => {
  auth(req, res, next, { checkUserName: true, checkPaymentMethod: true });
};

module.exports = {
  authPlusVerifyUserName,
  authPlusVerifySellerVerification,
  authPlusVerifyPaymentMethod,
};
