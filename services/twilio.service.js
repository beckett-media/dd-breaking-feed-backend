const { stringConstants } = require("../util/constants");
const { twilioClient } = require("../twilio/twilio.client");
const ApiError = require("../util/ApiError");
const { errorObjects } = require("../util/errorObjects");
const SimpleLogger = require("../config/logger");

const sendOtpSMS = async function (data) {
  try {
    await twilioClient.verify
      .services(process.env.TWILLO_MESSAGE_SID)
      .verifications.create({
        to: data.countryCode + data.phoneNumber,
        channel: "sms",
      });
  } catch (error) {
    console.log(error);
    if (error.code === 60203) {
      throw new ApiError(
        400,
        stringConstants.TWILIO_SEND_MAX_LIMIT,
        errorObjects.TWILIO_SEND_MAX_LIMIT
      );
    }
    if (error.code === 20429) {
      throw new ApiError(
        400,
        stringConstants.TWILIO_TOO_MANY_REQUEST,
        errorObjects.TWILIO_TOO_MANY_REQUEST
      );
    }
    throw new ApiError(
      400,
      stringConstants.TWILIO_API_ERROR,
      errorObjects.TWILIO_API_ERROR
    );
  }
};

const verifyOtpSMSPhone = async function ({ mobile, otp }) {
  try {
    const response = await twilioClient.verify
      .services(process.env.TWILLO_MESSAGE_SID)
      .verificationChecks.create({
        to: mobile.countryCode + mobile.phoneNumber,
        code: otp,
      });

    if (response.valid !== true) {
      throw new ApiError(
        400,
        stringConstants.WRONG_OTP_CODE,
        errorObjects.WRONG_OTP_CODE
      );
    }
  } catch (error) {
    SimpleLogger.debug(error);
    throw new ApiError(
      400,
      stringConstants.NOT_ABLE_TO_VERIFY_OTP_CODE,
      errorObjects.NOT_ABLE_TO_VERIFY_OTP_CODE
    );
  }
};

module.exports = {
  sendOtpSMS,
  verifyOtpSMSPhone,
};
