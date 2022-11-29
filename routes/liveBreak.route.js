const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const liveBreakValidation = require("../validations/liveBreak.validation");
const { liveBreakController } = require("../controllers");
const router = express.Router();

router.post(
  "/create",
  validate(liveBreakValidation.createLiveBreak),
  auth,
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
  auth,
  liveBreakController.updateLiveBreak
);

router.patch(
  "/start/:id",
  validate(liveBreakValidation.startLiveBreak),
  auth,
  liveBreakController.startLiveBreak
);

router.patch(
  "/stop/:id",
  validate(liveBreakValidation.startLiveBreak),
  auth,
  liveBreakController.stopLiveBreak
);

router.get("/", validate(liveBreakValidation.getLiveBreaks), auth, liveBreakController.getLiveBreaks);

router.get("/save/user/:id", validate(liveBreakValidation.getSavedLiveBreaksByUserId), auth, liveBreakController.getSavedLiveBreaksByUserId);

router.get("/info", auth, liveBreakController.getLiveBreakInfo);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: CreateLiveBreak
 *   description: Create Live Break
 */

/**
 * @swagger
 * /live-break/create:
 *   post:
 *     summary: Create Live Break
 *     tags: [CreateLiveBreak]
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
 *                 enum: ["Team Break", "Division Break", "Player Break", "Random Break"]
 *               description:
 *                 type: string
 *                 required: true
 *               buyInCost:
 *                 type: number,
 *                 description: must be positive integer
 *               slotsAvailable:
 *                 type: Number,
 *                 description: must be positive integer
 *                 required: true if buyInCost exists
 *             example:
 *               title : Test Stream 1234,
 *               scheduledDateTime: 2022-11-29T11:37:17.560Z
 *               category: Sports Cards
 *               breakType: Team Break
 *               description: 123
 *               buyInCost: 12
 *               slotsAvailable: 10
 */

/**
 * @swagger
 * tags:
 *   name: UpdateLiveBreak
 *   description: Update Live Break
 */

/**
 * @swagger
 * /live-break/update/{id}:
 *   patch:
 *     summary: Update Live Break
 *     tags: [UpdateLiveBreak]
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
 *                 enum: ["Team Break", "Division Break", "Player Break", "Random Break"]
 *               description:
 *                 type: string
 *                 required: true
 *               buyInCost:
 *                 type: number,
 *                 description: must be positive integer
 *               slotsAvailable:
 *                 type: Number,
 *                 description: must be positive integer
 *                 required: true if buyInCost exists
 *             example:
 *               title : Test Stream 1234,
 *               scheduledDateTime: 2022-11-29T11:37:17.560Z
 *               category: Sports Cards
 *               breakType: Team Break
 *               description: 123
 *               buyInCost: 12
 *               slotsAvailable: 10
 */

/**
 * @swagger
 * tags:
 *   name: DeleteLiveBreak
 *   description: Delete Live Break
 */

/**
 * @swagger
 * /live-break/delete/{id}:
 *   delete:
 *     summary: Delete Live Break
 *     tags: [DeleteLiveBreak]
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
 * tags:
 *   name: LiveBreakInfo
 *   description: Get values like break type, categories, etc
 */

/**
 * @swagger
 * /live-break/info/?select=cat,cat_with_sub,break_type:
 *   get:
 *     summary: You can pass cat for getting categories, cat_with_sub for categories with sub categories, and break_type for getting break types
 *     tags: [LiveBreakInfo]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: select
 *         schema:
 *           type: string
 *         description: You can pass cat for getting categories, cat_with_sub for categories with sub categories, and break_type for getting break types
 *         example: cat,cat_with_sub,break_type
 */

/**
 * @swagger
 * tags:
 *   name: StartLiveBreak
 *   description: Start Live Break
 */

/**
 * @swagger
 * /live-break/start/{id}:
 *   patch:
 *     summary: Start Live Break
 *     tags: [StartLiveBreak]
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
 * tags:
 *   name: StopLiveBreak
 *   description: Stop Live Break
 */

/**
 * @swagger
 * /live-break/stop/{id}:
 *   patch:
 *     summary: Stop Live Break
 *     tags: [StopLiveBreak]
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
 * tags:
 *   name: GetLiveBreaks
 *   description: Get Live Breaks
 */

/**
 * 
 * 
 * @swagger
 * /live-break:
 *   get:
 *     summary: Get Live Breaks
 *     tags: [GetLiveBreaks]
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
 *               pageSize:
 *                 type: number
 *               pageNumber:
 *                 type: number
 *             example:
 *               pageSize: 2
 *               pageNumber: 1 
 */

/**
 * @swagger
 * tags:
 *   name: GetUserSavedLiveBreak
 *   description: Get User Saved Live Break
 */

/**
 * 
 * 
 * @swagger
 * /live-break/save/user/{id}:
 *   get:
 *     summary: Get User Saved Live Break
 *     tags: [GetUserSavedLiveBreak]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        description: id will be User Id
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
