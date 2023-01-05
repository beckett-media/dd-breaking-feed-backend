const express = require("express");
const router = express.Router();
const { brainTreeController } = require("../controllers");
const auth = require("../middlewares/auth");
const { authPlusVerifyPaymentMethod } = require("../middlewares/helperAuth");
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
  [authPlusVerifyPaymentMethod, validate(brainTreeValidation.chargeSaleItem)],
  brainTreeController.chargeSaleItem
);

router.get(
  "/transaction",
  [auth, validate(brainTreeValidation.getTransactions)],
  brainTreeController.getTransactions
);

router.get(
  "/buyer-orders",
  [auth, validate(brainTreeValidation.getBuyerOrders)],
  brainTreeController.getBuyerOrders
);

router.get(
  "/seller-transactions",
  [auth, validate(brainTreeValidation.getBuyerOrders)],
  brainTreeController.getSellerTransactions
);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Brain Tree Payment Apis
 *   description: Apis to add payment method, get payment methods, charge sale item and get transactions
 */

/**
 * @swagger
 * /braintree-payment/client-token:
 *   get:
 *     summary: Get Transactions
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 */

/**
 * @swagger
 * /braintree-payment/payment-method:
 *   post:
 *     summary: Add Payment Method
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nonce
 *             properties:
 *               nonce:
 *                 type: string
 *                 required: true
 *                 description: nonce will be the payment method nonce you get from braintree client side
 *             example:
 *               nonce: fake-invalid-visa-nonce
 */

/**
 * @swagger
 * /braintree-payment/payment-method:
 *   get:
 *     summary: Get Payment Methods
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: page
 *        description: Page number you want to get
 *      - in: path
 *        name: limit
 *        description: limit will be the number of payment methods you want in one request
 *     requestBody:
 *       required: false
 */

/**
 * @swagger
 * /braintree-payment/transaction:
 *   get:
 *     summary: Get Transactions
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: page
 *        description: Page number you want to get
 *      - in: path
 *        name: limit
 *        description: limit will be the number of transaction you want in one request
 *     requestBody:
 *       required: false
 */

/**
 * @swagger
 * /braintree-payment/buyer-orders:
 *   get:
 *     summary: Get Buyer Orders (detailed transactions)
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: liveBreakId
 *        description: Incase you want to get orders of a specific live break
 *      - in: path
 *        name: saleItemId
 *        description: Incase you want to get orders of a specific sale item
 *      - in: path
 *        name: transactionId
 *        description: Incase you want to get order for a specific transaction
 *     requestBody:
 *       required: false
 */

/**
 * @swagger
 * /braintree-payment/seller-transactions:
 *   get:
 *     summary: Get seller transactions (detailed transactions)
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: liveBreakId
 *        description: Incase you want to get transactions of a specific live break
 *      - in: path
 *        name: saleItemId
 *        description: Incase you want to get transactions of a specific sale item
 *      - in: path
 *        name: transactionId
 *        description: Incase you want a specific transaction
 *     requestBody:
 *       required: false
 */

/**
 * @swagger
 * /braintree-payment/charge-sale-item:
 *   post:
 *     summary: Charge for Sale Item purchase
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - liveBreakId
 *               - liveBreakItemId
 *             properties:
 *               liveBreakId:
 *                 type: string
 *                 required: true
 *                 description: this will be liveBreak Id
 *               liveBreakItemId:
 *                 type: string
 *                 required: true
 *                 description: this will be live Break Sale Item Id
 *               paymentMethodId:
 *                 type: string
 *                 description: this will be registered payment method Id
 *             example:
 *               liveBreakId: HqI8qGqXBR
 *               liveBreakItemId: DdD3JtjsTU
 *               paymentMethodId: 63999fc6c2e1fa325ace5491
 */
