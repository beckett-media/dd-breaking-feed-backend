const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const saleItemValidation = require("../validations/saleItem.validation");
const { saleItemController } = require("../controllers");
const router = express.Router();

router.post(
  "/create",
  validate(saleItemValidation.createSaleItem),
  auth,
  saleItemController.createSaleItem
);

router.delete(
  "/delete",
  validate(saleItemValidation.deleteSaleItem),
  auth,
  saleItemController.deleteSaleItem
);

router.patch(
  "/update",
  validate(saleItemValidation.updateSaleItem),
  auth,
  saleItemController.updateSaleItem
);

router.post(
  "/purchase",
  validate(saleItemValidation.purchaseSaleItem),
  auth,
  saleItemController.purchaseSaleItem
);

router.get("/", validate(saleItemValidation.getSaleItems), auth, saleItemController.getSaleItems);

module.exports = router;
