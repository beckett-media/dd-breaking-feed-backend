const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const { authPlusVerifyUserName } = require("../middlewares/helperAuth");
const chatValidation = require("../validations/chat.validation");
const { chatController } = require("../controllers");
const router = express.Router();

// router.post(
//   "/message",
//   validate(chatValidation.sendChatMessage),
//   authPlusVerifyUserName,
//   chatController.sendChatMessage
// );

router.get(
  "/",
  validate(chatValidation.getChatMessages),
  auth,
  chatController.getChatMessages
);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Chat Api
 *   description: Api to send chat message and get live break messages
 */

/**
 * @swagger
 * /chat:
 *   get:
 *     summary: Get all chat messages
 *     tags: [Chat Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: liveBreakId
 *         schema:
 *           type: string
 *         description: this should be id of existing live break
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of messages you want to get in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         example: "createdAt:desc"
 *         description: sortBy is for sorting, which fields you want to sort by ascending or descending
 */