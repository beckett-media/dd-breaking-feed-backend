const twilio = require("twilio");

const twilioClient = twilio(
  process.env.TWILLO_ACCOUNT_SID,
  process.env.TWILLO_AUTH_TOKEN
);

module.exports = { twilioClient };
