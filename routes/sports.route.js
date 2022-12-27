const express = require("express");
const appAuth = require("../middlewares/authenticateApp");
const auth = require("../middlewares/auth");
const sportsController = require("../controllers/sports.controller");

const router = express.Router();

router
  .route("/categories")
  .get([appAuth, auth], sportsController.getSportsCategories);

module.exports = router;
