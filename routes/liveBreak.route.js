const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const {
  authPlusVerifyUserName,
  authPlusVerifySellerVerification,
} = require("../middlewares/helperAuth");
const liveBreakValidation = require("../validations/liveBreak.validation");
const { liveBreakController } = require("../controllers");
const router = express.Router();

router.get("/info", auth, liveBreakController.getLiveBreakInfo);

router.post(
  "/info-sub-cat",
  validate(liveBreakValidation.getSubCategoriesForACategory),
  auth,
  liveBreakController.getSubCategoriesForACategory
);

router.get(
  "/current-user",
  validate(liveBreakValidation.getLiveBreakCurrentUser),
  authPlusVerifyUserName,
  liveBreakController.getLiveBreakCurrentUser
);

router.post(
  "/create",
  validate(liveBreakValidation.createLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.createLiveBreak
);

router.delete(
  "/delete/:id",
  validate(liveBreakValidation.deleteLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.deleteLiveBreak
);

router.patch(
  "/update/:id",
  validate(liveBreakValidation.updateLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.updateLiveBreak
);

router.patch(
  "/start/:id",
  validate(liveBreakValidation.startLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.startLiveBreak
);

router.get(
  "/teams",
  validate(liveBreakValidation.queryTeams),
  authPlusVerifyUserName,
  liveBreakController.queryTeams
);

router.get(
  "/divisions",
  validate(liveBreakValidation.getDivisionsNames),
  authPlusVerifyUserName,
  liveBreakController.getDivisionsNames
);

router.get(
  "/purchased-slots",
  validate(liveBreakValidation.getPurchasedSlotsForLiveBreakPublic),
  auth,
  liveBreakController.getPurchasedSlotsForLiveBreakPublic
);

router.patch(
  "/stop/:id",
  validate(liveBreakValidation.startLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.stopLiveBreak
);

router.get(
  "/:id",
  validate(liveBreakValidation.getLiveBreakById),
  auth,
  liveBreakController.getLiveBreakById
);

router.get(
  "/",
  validate(liveBreakValidation.getLiveBreaks),
  auth,
  liveBreakController.getLiveBreaks
);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Live Break Api
 *   description: Api to create, update, delete, get live break info (categories, sub-categories, breakType)
 */

/**
 * @swagger
 * /live-break/create:
 *   post:
 *     summary: Create Live Break
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - scheduledDateTime
 *               - category
 *               - breakType
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 required: true
 *               scheduledDateTime:
 *                 type: date
 *                 required: true
 *                 format: YYYY-MM-DDTHH:MM:SS:000Z
 *                 description: must be ISO 8601
 *               category:
 *                 type: string
 *                 required: true
 *                 enum: ["Sports Cards", "Non-Sports Cards", "Trading Cards"]
 *               breakType:
 *                 type: string
 *                 required: true
 *                 enum: ["Team Break", "Division Break", "Character Break", "Random Break"]
 *               description:
 *                 type: string
 *                 required: true
 *               isBuyIn:
 *                 type: boolean,
 *                 description: must be boolean
 *             example:
 *               title : Test Stream 1234,
 *               scheduledDateTime: 2022-11-29T11:37:17.560Z
 *               category: Sports Cards
 *               breakType: Team Break
 *               description: 123
 *               isBuyIn: true
 */

/**
 * @swagger
 * /live-break/update/{id}:
 *   patch:
 *     summary: Update Live Break
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be LiveBreak Id
 *        required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - scheduledDateTime
 *               - category
 *               - breakType
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 required: true
 *               scheduledDateTime:
 *                 type: date
 *                 required: true
 *                 format: YYYY-MM-DDTHH:MM:SS:000Z
 *                 description: must be ISO 8601
 *               category:
 *                 type: string
 *                 required: true
 *                 enum: ["Sports Cards", "Non-Sports Cards", "Trading Cards"]
 *               breakType:
 *                 type: string
 *                 required: true
 *                 enum: ["Team Break", "Division Break", "Character Break", "Random Break"]
 *               description:
 *                 type: string
 *                 required: true
 *               isBuyIn:
 *                 type: boolean,
 *                 description: must be boolean
 *             example:
 *               title : Test Stream 1234,
 *               scheduledDateTime: 2022-11-29T11:37:17.560Z
 *               category: Sports Cards
 *               breakType: Team Break
 *               description: 123
 *               isBuyIn: true
 */

/**
 * @swagger
 * /live-break/delete/{id}:
 *   delete:
 *     summary: Delete Live Break
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be LiveBreak Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /live-break/info/:
 *   get:
 *     summary: Get all categories with breakType
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 */

/**
 * @swagger
 * /live-break/info-sub-cat/:
 *   post:
 *     summary: Get Live Break Sub Categories by Category
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             required:
 *               - category
 *             properties:
 *               category:
 *                 type: string
 *                 required: true
 *             example:
 *               category : Sports Cards
 */

/**
 * @swagger
 * /live-break/start/{id}:
 *   get:
 *     summary: Start Live Break by Id
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be LiveBreak Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /live-break/{id}:
 *   get:
 *     summary: Get Live Break by Id
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be LiveBreak Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /live-break/stop/{id}:
 *   patch:
 *     summary: Stop Live Break By Id
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be LiveBreak Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /live-break:
 *   get:
 *     summary: Get all Live Breaks with filters
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of live breaks you want in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *       - in: query
 *         name: isLive
 *         schema:
 *           type: boolean
 *         description: true for live break, false for breaks that are not live
 *       - in: query
 *         name: breakType
 *         schema:
 *           type: string
 *           enums: ["Team Break", "Division Break", "Character Break", "Random Break"]
 *         description: Break type of live break
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enums: ["Sports Cards", "Non-Sports Cards", "Trading Cards"]
 *         description: Category of live break
 *       - in: query
 *         name: scheduled
 *         schema:
 *           type: boolean
 *         description: true for upcoming break, false for past live breaks
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: userId of the seller
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         example: "scheduledDateTime:asc,createdAt:desc"
 *         description: sortBy is for sorting, which fields you want to sort by ascending or descending
 */

/**
 *
 *
 * @swagger
 * /live-break/current-user:
 *   get:
 *     summary: Get Current User Live Breaks
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of live breaks you want in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *       - in: query
 *         name: isLive
 *         schema:
 *           type: boolean
 *         description: true for live break, false for breaks that are not live
 *       - in: query
 *         name: breakType
 *         schema:
 *           type: string
 *           enums: ["Team Break", "Division Break", "Character Break", "Random Break"]
 *         description: Break type of live break
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enums: ["Sports Cards", "Non-Sports Cards", "Trading Cards"]
 *         description: Category of live break
 *       - in: query
 *         name: scheduled
 *         schema:
 *           type: boolean
 *         description: true for upcoming break, false for past live breaks
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         example: "scheduledDateTime:asc,createdAt:desc"
 *         description: sortBy is for sorting, which fields you want to sort by ascending or descending
 */

/**
 *
 *
 * @swagger
 * /divisions:
 *   get:
 *     summary: Get the names of divisions and can filter using name string
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of live breaks you want in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: name of the division or sub string of the name
 */

/**
 *
 *
 * @swagger
 * /teams:
 *   get:
 *     summary: Get the teams and filter them teamName
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of records you want in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *       - in: query
 *         name: name
 *         schema:
 *           type: String
 *         description: filter teams by name (teamName) or could be subString of fullTeamName
 */

/**
 * @swagger
 * /purchased-slots:
 *   get:
 *     summary: Get Purchased Slots for Live Break for public, it will just return username and user profile pic and slots info
 *     tags: [Live Break Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: liveBreak
 *         schema:
 *           type: string
 *         required: true
 *       - in: query
 *         name: seller
 *         schema:
 *           type: string
 *         required: true
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *           maximum: 25
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 */
