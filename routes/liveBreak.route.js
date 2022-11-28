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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - startDate
 *               - category
 *               - breakType
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 required: true
 *               startDate:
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
 *               startDate: 2022-11-29T11:37:17.560Z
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
 *     parameters:
 *      - in: path
 *        name: id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - startDate
 *               - category
 *               - breakType
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 required: true
 *               startDate:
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
 *               startDate: 2022-11-29T11:37:17.560Z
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
 *     parameters:
 *      - in: path
 *        name: id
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
