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

router.post(
  "/create",
  validate(liveBreakValidation.createLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.createLiveBreak
);

router.delete(
  "/delete/:id",
  validate(liveBreakValidation.deleteLiveBreak),
  auth,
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

router.patch(
  "/stop/:id",
  validate(liveBreakValidation.startLiveBreak),
  authPlusVerifySellerVerification,
  liveBreakController.stopLiveBreak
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

// routes for general public to get breaks list
router.get(
  "/general-live-breaks",
  validate(liveBreakValidation.genericPagination),
  auth,
  liveBreakController.getGeneralLiveBreaks
);
router.get(
  "/general-upcoming-breaks",
  validate(liveBreakValidation.genericPagination),
  auth,
  liveBreakController.getGeneralUpcomingBreaks
);

// routes for user to get his breaks list
router.get(
  "/current-user-past-breaks",
  validate(liveBreakValidation.genericPagination),
  auth,
  liveBreakController.getCurrentUserPastBreaks
);
router.get(
  "/current-user-upcoming-breaks",
  validate(liveBreakValidation.genericPagination),
  auth,
  liveBreakController.getCurrentUserUpcomingBreaks
);
router.get(
  "/current-user-missed-breaks",
  validate(liveBreakValidation.genericPagination),
  auth,
  liveBreakController.getCurrentUserMissedBreaks
);

//// end of routes for user to get his breaks list

router.get(
  "/current-user",
  validate(liveBreakValidation.getLiveBreakCurrentUser),
  authPlusVerifyUserName,
  liveBreakController.getLiveBreakCurrentUser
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
 *   name: Breaks APIs
 *   description: Api to create, update, delete, get break info (categories, sub-categories, breakType)
 */

/**
 * @swagger
 * /live-break/create:
 *   post:
 *     summary: Create Break
 *     tags: [Breaks APIs]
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
 *     summary: Update Break
 *     tags: [Breaks APIs]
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
 *     summary: Delete Break
 *     tags: [Breaks APIs]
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
 *     tags: [Breaks APIs]
 *     security:
 *       - bearerAuth: []
 */

/**
 * @swagger
 * /live-break/info-sub-cat/:
 *   post:
 *     summary: Get Break Sub Categories by Category
 *     tags: [Breaks APIs]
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
 *     summary: Start Break by Id
 *     tags: [Breaks APIs]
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
 *     summary: Get Break by Id
 *     tags: [Breaks APIs]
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
 *     tags: [Breaks APIs]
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
 *     summary: Get all Breaks with filters
 *     tags: [Breaks APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of breaks you want in one request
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
 *     summary: Get Current User Breaks
 *     tags: [Breaks APIs]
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
 *     tags: [Breaks APIs]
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
 *     tags: [Breaks APIs]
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
 *     summary: Get Purchased Slots for a Break, for public use, it will just return username and user profile pic and slots info
 *     tags: [Breaks APIs]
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

/**
 * @swagger
 * /live-breaks/general-live-breaks:
 *   get:
 *     summary: Get general live breaks
 *     tags: [Breaks APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           maximum: 25
 *         description: Maximum number of live breaks to be returned
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: integer
 *         description: Page number of live breaks to be returned
 *     responses:
 *       200:
 *         description: General live breaks returned successfully
 */

/**
 * @swagger
 * /live-breaks/general-upcoming-breaks:
 *   get:
 *     summary: Get general upcoming breaks
 *     tags: [Breaks APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           maximum: 25
 *         description: Maximum number of upcoming breaks to be returned
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: integer
 *         description: Page number of upcoming breaks to be returned
 *     responses:
 *       200:
 *         description: General upcoming breaks returned successfully
 */

/**
 * @swagger
 * /current-user-past-breaks:
 *   get:
 *     summary: Get current user's past breaks
 *     tags: [Breaks APIs]
 *     parameters:
 *       - name: pageSize
 *         in: query
 *         description: Number of results per page
 *         required: false
 *         type: number
 *       - name: pageNumber
 *         in: query
 *         description: Page number
 *         required: false
 *         type: number
 *     responses:
 *       200:
 *         description: General upcoming breaks returned successfully
 */

/**
 * @swagger
 * /current-user-upcoming-breaks:
 *   get:
 *     summary: Get current user's upcoming breaks
 *     tags: [Breaks APIs]
 *     parameters:
 *       - name: pageSize
 *         description: Number of results per page
 *         in: query
 *         type: integer
 *         maximum: 25
 *       - name: pageNumber
 *         description: Page number
 *         in: query
 *         type: integer
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved current user upcoming breaks
 */

/**
 * @swagger
 * /current-user-missed-breaks:
 *   get:
 *     summary: Get current user's missed breaks
 *     tags: [Breaks APIs]
 *     parameters:
 *       - name: pageSize
 *         description: Number of results per page
 *         in: query
 *         type: integer
 *         maximum: 25
 *       - name: pageNumber
 *         description: Page number
 *         in: query
 *         type: integer
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved current user missed breaks
 */
