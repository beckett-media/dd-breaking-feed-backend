/**
 * All the middleware for limiting requests to an end point
 */
const RateLimit = require("express-rate-limit");
const MongoStore = require("rate-limit-mongo");
const SimpleLogger = require("../config/logger");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const { createResObject } = require("../util/utilFunctions");

let dbConnectionString = process.env.MONGODB_URL;
if (process.env.NODE_ENV === "test") {
  dbConnectionString = "mongodb://localhost/snap_grade_test";
}

module.exports.globalLimiter = new RateLimit({
  store: new MongoStore({
    uri: dbConnectionString,
    collectionName: stringConstants.collectionNames.GLOBAL_REQ_RATE_RECORDS,
    errorHandler: (err) => {
      SimpleLogger.error(err);
    },
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000,
  message: createResObject(
    false,
    {},
    stringConstants.TOO_MANY_REQUESTS,
    errorObjects.TOO_MANY_REQUESTS
  ),
});

module.exports.wrongSigninLimiter = new RateLimit({
  store: new MongoStore({
    uri: dbConnectionString,
    collectionName: stringConstants.collectionNames.WRONG_SIGNIN_REQ_RECORDS,
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  skipSuccessfulRequests: true,
  message: createResObject(
    false,
    {},
    stringConstants.TOO_MANY_REQUESTS,
    errorObjects.TOO_MANY_REQUESTS
  ),
});
