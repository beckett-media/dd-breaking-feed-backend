const auth = require("./auth");

const authPlusVerifyUserName = (req, res, next) => {
  auth(req, res, next, { checkUserName: true });
};

const authPlusVerifyPaymentMethod = (req, res, next) => {
  auth(req, res, next, { checkUserName: true, checkPaymentMethod: true });
};

module.exports = { authPlusVerifyUserName, authPlusVerifyPaymentMethod };
