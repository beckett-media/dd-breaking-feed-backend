const httpStatus = require("http-status");
const getUser = require("../services/getUser");
const ApiError = require("../util/ApiError");

module.exports = async (req, res, next) => {
  const appToken = req.headers["x-app-token"];
  const authToken = req.headers["x-auth-token"];

  if (!appToken || !authToken)
    return next(new ApiError(httpStatus.BAD_REQUEST, "Tokens not found"));

  try {
    const payload = {
      headers: {
        authToken,
        appToken,
      },
    };
    let { success, user } = await getUser(payload);
    if (!success)
      return next(new ApiError(httpStatus.BAD_REQUEST, "User not found"));
      if (!user.username)
        return next(new ApiError(httpStatus.BAD_REQUEST, "Please update your profile, username is missing"));
    req.user = user;
    return next();
  } catch (ex) {
    return res.json(ex);
  }
};
