const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const chatValidation = require("../validations/chat.validation");
const { chatController } = require("../controllers");
const router = express.Router();

router.post(
  "/message",
  validate(chatValidation.sendChatMessage),
  auth,
  chatController.sendChatMessage
);

router.get(
  "/",
  validate(chatValidation.getChatMessages),
  auth,
  chatController.getChatMessages
);

module.exports = router;
