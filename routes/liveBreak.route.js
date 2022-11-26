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

module.exports = router;
