const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const _ = require("lodash");

const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const appAuth = require("../middlewares/authenticateApp");
const { User } = require("../mongoose-models/user.model");
const {
  valRegisterRequest,
  valUsernameRequest,
  valChangePasswordRequest,
  valNewPasswordRequest,
  valVerifyOtp,
  valUserInfoUpdate,
} = require("../validations/user.validation");
const { createResObject, generate } = require("../util/utilFunctions");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const sendMail = require("../services/email.service");

const { userController } = require("../controllers");
// const { createBrainTreeCustomerId } = require("../services/brainTree.service");

/**
 * Register user with full name, email and password
 */

router.post(
  "/register-user",
  [appAuth, validate(valRegisterRequest)],
  async (req, res) => {
    const email = req.body.email.toLowerCase();
    const deviceToken = req.body.deviceToken;
    const osType = req.body.osType;

    let firstSignin = true;

    let user = await User.findOne({ email });

    if (user)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_EMAIL_ALREADY_EXISTS,
            errorObjects.USER_EMAIL_ALREADY_EXISTS
          )
        );

    user = new User(_.pick(req.body, ["email", "password", "firstName", "lastName"]));

    user.addDeviceToken(deviceToken);
    user.metadata.osType = osType;
    user.metadata.signupType = stringConstants.signupType.IN_APP;

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);

    const token = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken.token;

    user = await user.save();

    res.header(stringConstants.AUTH_TOKEN_STRING, token.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: token.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.USER_REGISTERATION_SUCCESSFUL
      )
    );
  }
);

router.post(
  "/add-update-username",
  [appAuth, auth, validate(valUsernameRequest)],
  async (req, res) => {
    const userId = req.user._id;
    const username = req.body.username.toLowerCase();
    let user = await User.findOne({ username: username });
    if (user)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USERNAME_ALREADY_TAKEN,
            errorObjects.USERNAME_ALREADY_TAKEN
          )
        );
    user = await User.findById(userId);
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
    user.username = username;
    user.isComplete = user.isBasicInfoCompleted();
    user = await user.save();

    user = user.getUserBasicInfo();

    // fix below
    // updateUserWebhook(user, headers);

    return res.send(
      createResObject(true, { user }, stringConstants.UPDATE_SUCCESSFUL)
    );
  }
);

/**
 * Route to change password
 */
router.post(
  "/change-password",
  [appAuth, validate(valChangePasswordRequest), auth],
  async (req, res) => {
    const newPassword = req.body.newPassword;
    const oldPassword = req.body.oldPassword;
    const userId = req.user._id;

    let user = await User.findById(userId);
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

        const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.INCORRECT_PASSWORD,
            errorObjects.INCORRECT_PASSWORD
          )
        );

    const salt = await bcrypt.genSalt(10);
    const encrypterNewPass = await bcrypt.hash(newPassword, salt);

    user = await User.findByIdAndUpdate(
      userId,
      { $set: { password: encrypterNewPass } },
      { new: true }
    );

    return res.send(
      createResObject(
        true,
        { user },
        stringConstants.PASSWORD_UPDATED_SUCCESSFULLY
      )
    );
  }
);

/**
 * GET route to fetch user details including settins
 */
router.get("/user-details", [auth], async (req, res) => {
  const user = await User.findById(req.user._id);
  let userDetails = user.getUserDetails();
  return res.send(
    createResObject(
      true,
      { user: userDetails },
      stringConstants.FETCH_SUCESSFUL
    )
  );
});

router.delete("/delete-account", [appAuth, auth], async (req, res) => {
  await req.user.delete();
  return res.send(createResObject(true, {}, "Account deleted successfully"));
});

/**
 * Generate OTP
 */
router.post("/generate-otp", [appAuth], async (req, res) => {
  const email = req.body.email;

  let user = await User.findOne({ email });
  if (!user)
    return res
      .status(400)
      .send(
        createResObject(
          false,
          {},
          stringConstants.USER_EMAIL_NOT_FOUND,
          errorObjects.USER_EMAIL_NOT_FOUND
        )
      );

  const otp = generate(6);

  user = await User.findOneAndUpdate(
    { email },
    { $set: { otp, isOTPVerified: false } }
  );

  const mail = await sendMail({
    email,
    subject: "OTP for Forgot Password",
    text: `Your forgot password OTP is ${otp}`,
  });

  const { success = false } = mail;
  if (success) {
    return res.send(createResObject(true, stringConstants.OTP_GENERATED));
  }

  return res.send(
    createResObject(
      false,
      stringConstants.OTP_GENERATE_ISSUE,
      errorObjects.OTP_GENERATE_ISSUE
    )
  );
});

/**
 * Verify OTP
 */
router.post(
  "/verify-otp",
  [appAuth, validate(valVerifyOtp)],
  async (req, res) => {
    const otp = req.body.otp;
    const email = req.body.email;

    let user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_EMAIL_NOT_FOUND,
            errorObjects.USER_EMAIL_NOT_FOUND
          )
        );

    const { otp: dbOtp = 0 } = user;
    if (dbOtp) {
      if (dbOtp === Number(otp)) {
        user = await User.findOneAndUpdate(
          { email },
          { $set: { otp: 0, isOTPVerified: true } }
        );
      } else {
        return res
          .status(500)
          .send(
            createResObject(
              false,
              {},
              stringConstants.INVALID_OTP,
              errorObjects.INVALID_OTP
            )
          );
      }
    } else {
      return res
        .status(500)
        .send(
          createResObject(
            false,
            {},
            stringConstants.NO_OTP,
            errorObjects.NO_OTP
          )
        );
    }

    return res.send(createResObject(true, stringConstants.VERIFY_OTP));
  }
);

/**
 * Change user password
 */
router.post(
  "/new-password",
  [appAuth, validate(valNewPasswordRequest)],
  async (req, res) => {
    const newPassword = req.body.newPassword;
    const email = req.body.email;

    let user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_EMAIL_NOT_FOUND,
            errorObjects.USER_EMAIL_NOT_FOUND
          )
        );

    const { isOTPVerified = false } = user;
    if (!isOTPVerified) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.OTP_NOT_VERIFIED,
            errorObjects.OTP_NOT_VERIFIED
          )
        );
    }

    const salt = await bcrypt.genSalt(10);
    const encrypterNewPass = await bcrypt.hash(newPassword, salt);

    user = await User.findOneAndUpdate(
      { email },
      { $set: { password: encrypterNewPass, isOTPVerified: false } }
    );

    return res.send(
      createResObject(true, stringConstants.PASSWORD_UPDATED_SUCCESSFULLY)
    );
  }
);

/**
 * Updating User info
 */
router.patch(
  "/update-info",
  [appAuth, validate(valUserInfoUpdate), auth],
  userController.updateUser
);

module.exports = router;
