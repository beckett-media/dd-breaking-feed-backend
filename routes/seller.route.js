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
  "/bank-acccount",
  [appAuth, validate(sellerValidation.addSellerBankAccount), auth],
  sellerController.addSellerBankAccount
);

router.post(
  "/additional-info",
  [appAuth, validate(sellerValidation.addAdditionalInfo), auth],
  sellerController.addAdditionalInfo
);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Seller verification Apis
 *   description: Apis to add seller verification, return address, bank account and additional info
 */

/**
 * @swagger
 * /signup-rules:
 *   get:
 *     summary: Get Seller Signup Rules
 *     tags: [Seller verification Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 */

/**
 * @swagger
 * /verification:
 *   post:
 *     summary: Seller Verification
 *     tags: [Seller verification Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               verificationType:
 *                 type: string
 *                 enum: ["Passport", "DrivingLicense", "IdentityCard"]
 *               frontOfID:
 *                 type: string
 *               backOfID:
 *                 type: string
 */

/**
 * @swagger
 * /address:
 *   post:
 *     summary: Add Seller Return Address
 *     tags: [Seller verification Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               streetAddress1:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               streetAddress2:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               city:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               state:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               country:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               zipcode:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 10
 */

/**
 * @swagger
 * /bank-acccount:
 *   post:
 *     summary: Add Seller Bank Account
 *     tags: [Seller verification Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               accountHolderName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               accountNumber:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               routingNumber:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               accountType:
 *                 type: string
 *                 enum: ["checking", "savings"]
 */

/**
 * @swagger
 * /additional-info:
 *   post:
 *     summary: Add Additional Info
 *     tags: [Seller verification Apis]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               estimatedInventoryValue:
 *                 type: string
 *                 maxLength: 50
 *               einNumber:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               inventoryPhotoVideoUrl:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 350
 *               whenGoLive:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               biggestSellingSocialPlatform:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 50
 *                   link:
 *                     type: string
 *                     minLength: 1
 *                     maxLength: 255
 *               biggestSellingPlatform:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               lastNintyDaysSale:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               lastNintyDaysSalePlatform:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *               howDidYouHearAboutUs:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 */
