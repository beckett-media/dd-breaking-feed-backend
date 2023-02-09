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

router.patch(
  "/payment-method/make-default/:paymentMethodId",
  [auth, validate(brainTreeValidation.makePaymentMethodDefault)],
  brainTreeController.makePaymentMethodDefault
);

router.get(
  "/default-payment-method",
  [auth],
  brainTreeController.getDefaultPaymentMethod
);

router.post(
  "/purchase-sale-item",
  [validate(brainTreeValidation.purchaseSaleItem), auth],
  brainTreeController.purchaseSaleItem
);

router.get(
  "/purchased-items",
  [auth, validate(brainTreeValidation.buyerPurchasedOrders)],
  brainTreeController.getPurchasedItems
);

router.get(
  "/purchased-items/:orderId",
  [auth, validate(brainTreeValidation.getPurchaseOrderDetails)],
  brainTreeController.getPurchaseOrderDetails
);

router.get(
  "/seller-sold-items",
  [auth, validate(brainTreeValidation.sellerSoldItems)],
  brainTreeController.getSellerSoldItems
);

router.get(
  "/seller-sold-items/:orderId",
  [auth, validate(brainTreeValidation.getSoldOrderDetails)],
  brainTreeController.getSellerOrderDetails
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
 * /client-token:
 *   get:
 *     summary: Get Braintree Client Token
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 */

/**
 * @swagger
 * /braintree-payment/payment-method:
 *   post:
 *     summary: Add Payment Method (Maximum 10 payment methods can be added)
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
 *               billingAddress:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 255
 *                   lastName:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 255
 *                   streetAddress:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 250
 *                   extendedAddress:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 250
 *                   locality:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 250
 *                   region:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 250
 *                   postalCode:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 250
 *                   countryName:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 70
 *                     description: Country name accepted by Braintree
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
 *        name: pageNumber
 *        description: pageNumber number you want to get
 *      - in: path
 *        name: pageSize
 *        description: pageSize will be the number of payment methods you want in one request
 *      - in: path
 *        name: default
 *        description: default will be true if you want to get default payment method
 *     requestBody:
 *       required: false
 */

/**
 * @swagger
 * /braintree-payment/purchase-sale-item:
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
 *               - saleItemId
 *             properties:
 *               addressId:
 *                 type: string
 *                 description: this will be registered address Id
 *               saleItemId:
 *                 type: string
 *                 required: true
 *                 description: this will be live Break Sale Item Id
 *               paymentMethodId:
 *                 type: string
 *                 description: this will be registered payment method Id
 *               deviceData:
 *                 type: string
 *                 description: this will be device data for fraud detection. (for now it is optional)
 *             example:
 *               addressId: HqI8qGqXBR
 *               saleItemId: DdD3JtjsTU
 *               paymentMethodId: 63999fc6c2e1fa325ace5491
 *               deviceData: "string"
 */

/**
 * @swagger
 * /purchased-items:
 *   get:
 *     summary: Get Purchased Items
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: liveBreak
 *         schema:
 *           type: string
 *         description: ID of the liveBreak
 *       - in: query
 *         name: seller
 *         schema:
 *           type: string
 *         description: ID of the seller
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           maximum: 40
 *         description: Number of items per page
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: integer
 *         description: Current page number
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: Field to sort by
 */

/**
 * @swagger
 * /purchased-items/{orderId}:
 *   get:
 *     summary: Get Purchase Order Details
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         schema:
 *           type: string
 *         description: ID of the order
 */

/**
 * @swagger
 * /seller-sold-items:
 *   get:
 *     summary: Get Sold Items by Seller
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: liveBreak
 *         schema:
 *           type: string
 *         description: ID of the liveBreak
 *       - in: query
 *         name: buyer
 *         schema:
 *           type: string
 *         description: ID of the buyer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           maximum: 40
 *         description: Number of items per page
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: integer
 *         description: Current page number
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: Field to sort by
 */

/**
 * @swagger
 * /seller-sold-items/{orderId}:
 *   get:
 *     summary: Get Sold Order Details
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         schema:
 *           type: string
 *         description: ID of the order
 */

/**
 * @swagger
 * /default-payment-method:
 *   get:
 *     summary: Get Default Payment Method
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 */

/**
 * @swagger
 * /payment-method/make-default/{paymentMethodId}:
 *   patch:
 *     summary: Make a payment method default
 *     tags: [Brain Tree Payment Apis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: paymentMethodId
 *         required: true
 *         schema:
 *           type: string
 *           example: 5f5e5d5c5b5a5958
 */
