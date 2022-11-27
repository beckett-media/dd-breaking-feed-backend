const express = require("express");
const liveBreakRoute = require("./liveBreak.route");

const router = express.Router();

const defaultRoutes = [
  {
    path: "/live-break",
    route: liveBreakRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

module.exports = router;
