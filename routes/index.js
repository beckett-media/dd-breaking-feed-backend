const express = require("express");
const liveBreakRoute = require("./liveBreak.route");
const chatRoute = require("./chat.route");
const saleItemRoute = require("./saleItem.route");
const paymentRoute = require("./payment.route");
const docsRoute = require("./docs.route");

const router = express.Router();

const defaultRoutes = [
  {
    path: "/live-break",
    route: liveBreakRoute,
  },
  {
    path: "/chat",
    route: chatRoute,
  },
  {
    path: "/sale-item",
    route: saleItemRoute,
  },
  {
    path: "/braintree-payment",
    route: paymentRoute,
  },
  {
    path: "/user",
    route: require("./user.route"),
  },
  {
    path: "/authenticate",
    route: require("./auth.route"),
  },
  {
    path: "/sports",
    route: require("./sports.route"),
  },
  {
    path: "/seller",
    route: require("./seller.route"),
  },
  {
    path: "/address",
    route: require("./address.route"),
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
