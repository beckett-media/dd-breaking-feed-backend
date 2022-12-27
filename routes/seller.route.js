const express = require("express");
const validate = require("../middlewares/validate");
const appAuth = require("../middlewares/authenticateApp");
const auth = require("../middlewares/auth");
const authAdmin = require("../middlewares/authenticateAdmin");
const { sellerController } = require("../controllers");
const sellerValidation = require("../validations/seller.validation");

const router = express.Router();

router.get(
  "/signup-rules",
  [appAuth, auth],
  sellerController.getSellerSignupRules
);

router.post(
  "/verification",
  [appAuth, validate(sellerValidation.sellerVerification), auth],
  sellerController.sellerVerification
);

router.patch(
  "/verification/:id",
  [
    appAuth,
    validate(sellerValidation.sellerVerificationStatusChange),
    authAdmin,
  ],
  sellerController.updateStatus
);

router.post(
  "/address",
  [appAuth, validate(sellerValidation.addSellerReturnAddress), auth],
  sellerController.addSellerReturnAddress
);

router.post(
  "/additional-info",
  [appAuth, validate(sellerValidation.addAdditionalInfo), auth],
  sellerController.addAdditionalInfo
);

module.exports = router;
