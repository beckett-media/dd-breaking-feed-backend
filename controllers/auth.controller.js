const SimpleLogger = require("../config/logger");
const authService = require("../services/auth.service");
const { createResObject } = require("../util/utilFunctions");
const { stringConstants } = require("../util/constants");

const sendSmsOTP = async (req, res) => {
  const response = await authService.sendSmsOTP(req.body);

  if (response.isSuccess) {
    res
      .status(response.status || 200)
      .send(
        createResObject(response.isSuccess, response.data, response.message)
      );
  } else {
    res
      .status(response.status || 400)
      .send(
        createResObject(
          response.isSuccess,
          {},
          response.message,
          response.error || {}
        )
      );
  }
};

const verifySmsOtp = async (req, res) => {
  const response = await authService.verifySmsOTP(req.user, req.body);
  if (response.isSuccess) {
    res
      .status(response.status || 200)
      .send(
        createResObject(response.isSuccess, response.data, response.message)
      );
  } else {
    res
      .status(response.status || 400)
      .send(
        createResObject(
          response.isSuccess,
          {},
          response.message,
          response.error || {}
        )
      );
  }
};

const getSupportedGenderList = async (_req, res) => {
  try {
    const genders = await authService.getSupportedGenderList();
    res
      .status(200)
      .send(
        createResObject(true, { genders }, stringConstants.FETCH_SUCESSFUL)
      );
  } catch (err) {
    SimpleLogger.error(err);
    res
      .status(400)
      .send(
        createResObject(
          false,
          { error: err },
          "Sports Categories not fetched successfully"
        )
      );
  }
};

module.exports = {
  sendSmsOTP,
  verifySmsOtp,
  getSupportedGenderList,
};
