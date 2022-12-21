const jwt = require('jsonwebtoken');
const logger = require('../config/logger');
const { createResObject } = require('../util/utilFunctions');
const { stringConstants } = require('../util/constants');
const { errorObjects } = require('../util/errorObjects');

module.exports = (req, res, next) => {
  const token = req.header(stringConstants.APP_TOKEN_STRING);
  if (!token) {
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.APP_TOKEN_INVALID_OR_EXPIRED,
          errorObjects.APP_TOKEN_INVALID_OR_EXPIRED
        )
      );
  }

  try {
    jwt.verify(token, process.env.JWT_APP_KEY, {
      ignoreExpiration: true,
    });
    return next();
  } catch (error) {
    logger.error(error);
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.APP_TOKEN_INVALID_OR_EXPIRED,
          errorObjects.APP_TOKEN_INVALID_OR_EXPIRED
        )
      );
  }
};
