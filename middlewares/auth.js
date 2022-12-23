const jwt = require("jsonwebtoken");
const logger = require("../config/logger");
const { createResObject } = require("../util/utilFunctions");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const { User } = require("../mongoose-models/user.model");

module.exports = async (req, res, next) => {
  const token = req.header(stringConstants.AUTH_TOKEN_STRING);
  if (!token) {
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.NO_AUTH_TOKEN_FOUND,
          errorObjects.NO_AUTH_TOKEN_FOUND
        )
      );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_PRIATE_KEY);
    const role = decoded.role;
    // Check if user exists in the database, if not return from here itself
    const user = await User.findById(decoded._id);
    if (!user)
      return res
        .status(404)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ID_DOEST_NOT_EXISTS,
            errorObjects.USER_ID_DOEST_NOT_EXISTS
          )
        );
    req.user = user;
    return next();
  } catch (ex) {
    logger.error(ex);
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.INVALID_OR_TOKEN_EXPIRED,
          errorObjects.INVALID_OR_TOKEN_EXPIRED
        )
      );
  }
};
