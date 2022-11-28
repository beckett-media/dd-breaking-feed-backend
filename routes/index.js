const express = require("express");
const liveBreakRoute = require("./liveBreak.route");
const docsRoute = require('./docs.route');

const router = express.Router();

const defaultRoutes = [
  {
    path: "/live-break",
    route: liveBreakRoute,
  },
];

const devRoutes = [
  // routes available only in development mode
  {
    path: "/docs",
    route: docsRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (process.env.NODE_ENV === "development") {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

module.exports = router;
