const twilioService = require("./twilio.service");
const { stringConstants } = require("../util/constants");

const sendSmsOTP = async (body) => {
  await twilioService.sendOtpSMS(body);
  return {
    isSuccess: true,
    status: 200,
    message: "OTP sent successfully",
  };
};

const verifySmsOTP = async (user, body) => {
  await twilioService.verifyOtpSMSPhone(body);
  user.mobile = {
    ...body.mobile,
    isMobileNoVerified: true,
  };
  user.markModified("mobile");
  await user.save();
  return {
    isSuccess: true,
    status: 200,
    message: "Mobile number verified successfully.",
  };
};

const getSupportedGenderList = async () => {
  return Object.values(stringConstants.GENDER);
};

module.exports = {
  sendSmsOTP,
  verifySmsOTP,
  getSupportedGenderList,
};
