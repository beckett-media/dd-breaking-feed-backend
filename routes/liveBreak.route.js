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
