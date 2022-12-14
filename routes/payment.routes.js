const express = require("express");
const router = express.Router();
const { brainTreeController } = require("../controllers");
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const brainTreeValidation = require("../validations/brainTree.validation");

router.get("/client-token", [auth], brainTreeController.getClientToken);

router
  .route("/payment-method")
  .get(
    [auth, validate(brainTreeValidation.getPaymentMethods)],
    brainTreeController.getPaymentMethods
  )
  .post(
    [auth, validate(brainTreeValidation.addPaymentMethod)],
    brainTreeController.addPaymentMethod
  );

router.post(
  "/charge-sale-item",
  [auth, validate(brainTreeValidation.chargeSaleItem)],
  brainTreeController.chargeSaleItem
);

router.get(
  "/transaction",
  [auth, validate(brainTreeValidation.getTransactions)],
  brainTreeController.getTransactions
);

module.exports = router;
