const Joi = require("joi");
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const got = require("got");
const SimpleLogger = require("../config/logger");
const validate = require("../middlewares/validate");
const appAuth = require("../middlewares/authenticateApp");
const auth = require("../middlewares/auth");
const authAppleTokenMiddleware = require("../middlewares/authenticateAppleToken");
const authGoogleToken = require("../middlewares/authGoogleToken");
const authFacebookToken = require("../middlewares/authFacebookToken");
// const authTwitterToken = require("../middlewares/authTwitterToken");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const { createResObject } = require("../util/utilFunctions");
const authValidation = require("../validations/auth.validation");
const { wrongSigninLimiter } = require("../middlewares/rateLimiter");
const { User } = require("../mongoose-models/user.model");
const { authController } = require("../controllers");
const passport = require("passport");

router.post(
  "/sign-in-user",
  [wrongSigninLimiter, appAuth, validate(authValidation.valSignInRequest)],
  async (req, res) => {
    const email = req.body.email.toLowerCase();
    const deviceToken = req.body.deviceToken;
    const osType = req.body.osType;
    let firstSignin = false;
    let user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_EMAIL_NOT_FOUND,
            errorObjects.USER_EMAIL_NOT_FOUND
          )
        );

    const role = user.role;

    if (role !== stringConstants.role.USER || role !== user.role) {
      //   Forbidden resource
      return res
        .status(403)
        .send(
          createResObject(
            false,
            {},
            stringConstants.FORBIDDEN_RESOURCE,
            errorObjects.FORBIDDEN_RESOURCE
          )
        );
    }

    if (!user.password)
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );

    const isValid = await bcrypt.compare(req.body.password, user.password);
    if (!isValid)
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

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    const returnObject = {
      ...user.getUserDetails(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

router.post(
  "/sign-in-admin",
  [appAuth, validate(authValidation.valSignInRequest)],
  async (req, res) => {
    const email = req.body.email.toLowerCase();
    const password = req.body.password;

    let user = await User.findOne({ email: email });
    if (!user)
      return res
        .status(404)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_EMAIL_NOT_FOUND,
            errorObjects.USER_EMAIL_NOT_FOUND
          )
        );

    if (
      !user.password ||
      user.metadata.signupType !== stringConstants.signupType.IN_APP
    )
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.INVALID_SIGN_UP_METHOD,
            errorObjects.INVALID_SIGN_UP_METHOD(
              stringConstants.signupType.IN_APP
            )
          )
        );

    if (user.role !== stringConstants.role.ADMIN)
      return res
        .status(403)
        .send(
          createResObject(
            false,
            {},
            stringConstants.FORBIDDEN_RESOURCE,
            errorObjects.FORBIDDEN_RESOURCE
          )
        );

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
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

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    const userId = user._id;
    user = await User.findByIdAndUpdate(
      userId,
      { $set: { refreshToken: refreshToken.token } },
      { new: true }
    );

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin: null,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

/**
 * Route to sign in user using Twitter
 */
router.post(
  "/sign-in-with-twitter",
  [wrongSigninLimiter, appAuth, validate(authValidation.signInWithTwitter)],
  async (req, res) => {
    const {
      token,
      osType,
      deviceToken,
      firstName,
      lastName,
      email,
      twitterId,
    } = req.body;

    if (!token) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.TWITTER_NO_TOKEN,
            errorObjects.TWITTER_NO_TOKEN
          )
        );
    }
    //userData is declared but never used
    // const userData = await authTwitterToken(token);

    let user,
      firstSignin = false;

    if (!email) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.TWITTER_NO_EMAIL,
            errorObjects.TWITTER_NO_EMAIL
          )
        );
    }

    user = await User.findOne({ email });
    if (
      user &&
      user.metadata.signupType !== stringConstants.signupType.TWITTER
    ) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );
    }

    if (!user) {
      firstSignin = true;

      user = new User({
        firstName,
        lastName,
        email,
        twitterId,
        "metadata.signupType": stringConstants.signupType.TWITTER,
      });
    } else {
      const role = user.role;
      // Cannot use this route for admin login
      if (role !== stringConstants.role.USER || role !== user.role) {
        //   Forbidden resource
        return res
          .status(403)
          .send(
            createResObject(
              false,
              {},
              stringConstants.FORBIDDEN_RESOURCE,
              errorObjects.FORBIDDEN_RESOURCE
            )
          );
      }
    }

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    //   Store is not defined
    //   if (req.body.claimStore) {
    //     let store = await Store.findById(req.body.claimStore);
    //     store.user = user;
    //     await store.save();
    //   }

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

/**
 * Route to sign in user using Facebook
 */
router.post(
  "/sign-in-with-facebook",
  [wrongSigninLimiter, appAuth, validate(authValidation.signInWithFacebook)],
  async (req, res, next) => {
    const { token, osType, deviceToken, email } = req.body;

    if (!token) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.FACEBOOK_NO_TOKEN,
            errorObjects.FACEBOOK_NO_TOKEN
          )
        );
    }

    const userData = await authFacebookToken(token);
    const { first_name, last_name, id: facebookId } = userData;

    let user,
      firstSignin = false;

    if (!email) {
      return next(new Error("Facebook sign in email not found in payload"));
    }

    user = await User.findOne({ email });
    if (
      user &&
      user.metadata.signupType !== stringConstants.signupType.FACEBOOK
    ) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );
    }

    if (!user) {
      firstSignin = true;

      // Create a new user
      user = new User({
        firstName: first_name,
        lastName: last_name,
        email,
        facebookId,
        "metadata.signupType": stringConstants.signupType.FACEBOOK,
      });
    } else {
      const role = user.role;
      // Cannot use this route for admin login
      if (role !== stringConstants.role.USER || role !== user.role) {
        //   Forbidden resource
        return res
          .status(403)
          .send(
            createResObject(
              false,
              {},
              stringConstants.FORBIDDEN_RESOURCE,
              errorObjects.FORBIDDEN_RESOURCE
            )
          );
      }
    }

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    // Store is not defined
    // if (req.body.claimStore) {
    //   let store = await Store.findById(req.body.claimStore);
    //   store.user = user;
    //   await store.save();
    // }

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

/**
 * Route to sign in user using Google ID
 */
router.post(
  "/sign-in-with-google",
  [wrongSigninLimiter, appAuth],
  async (req, res, next) => {
    const token = req.body.token;
    const osType = req.body.osType;
    const deviceToken = req.body.deviceToken;

    if (!token) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.GOOGLE_NO_TOKEN,
            errorObjects.GOOGLE_NO_TOKEN
          )
        );
    }

    const userData = await authGoogleToken(token);
    //fullName will be replace with firstName and lastName
    const { given_name: fullName, email, kid: googleId } = userData;

    let user,
      firstSignin = false;

    if (!email) {
      return next(new Error("Google sign in email not found in payload"));
    }

    user = await User.findOne({ email });
    if (
      user &&
      user.metadata.signupType !== stringConstants.signupType.GOOGLE
    ) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );
    }

    if (!user) {
      firstSignin = true;
      // Create a new user
      user = new User({
        fullName: fullName || "name",
        email,
        googleId,
        "metadata.signupType": stringConstants.signupType.GOOGLE,
      });
    } else {
      const role = user.role;
      // Cannot use this route for admin login
      if (role !== stringConstants.role.USER || role !== user.role) {
        //   Forbidden resource
        return res
          .status(403)
          .send(
            createResObject(
              false,
              {},
              stringConstants.FORBIDDEN_RESOURCE,
              errorObjects.FORBIDDEN_RESOURCE
            )
          );
      }
    }

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    if (req.body.claimStore) {
      let store = await Store.findById(req.body.claimStore);
      store.user = user;
      await store.save();
    }

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

/**
 * Route to sign in user using Apple ID
 */
router.post(
  "/sign-in-with-apple",
  [wrongSigninLimiter, appAuth, authAppleTokenMiddleware],
  async (req, res, next) => {
    const email = req.payload.email;
    const userIdentifier = req.payload.sub;
    const deviceToken = req.body.deviceToken;
    const osType = req.body.osType;

    let user,
      schema,
      firstSignin = false;

    if (!email) {
      return next(new Error("Apple sign in email not found in payload"));
    } else if (!userIdentifier) {
      return next(
        new Error("Apple sign in user identifier not found in payload")
      );
    }

    user = await User.findOne({ email });
    if (user && user.metadata.signupType !== stringConstants.signupType.APPLE) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );
    }

    if (!user) {
      firstSignin = true;
      // Create a new user
      schema = Joi.object({
        fullName: Joi.string().required().min(2).max(255),
        userIdentifier: Joi.string().required(), // Already checked in middleware
        osType: Joi.string()
          .valid(
            stringConstants.osType.ANDROID,
            stringConstants.osType.iOS,
            stringConstants.osType.LINUX,
            stringConstants.osType.MAC_OS,
            stringConstants.osType.WINDOWS
          )
          .required(),
        deviceToken: Joi.string().required(),
      });

      const { error } = schema.validate(req.body);
      if (error)
        return res
          .status(400)
          .send(
            createResObject(
              false,
              {},
              stringConstants.REQUEST_VALIDATION_FAILED,
              errorObjects.REQUEST_VALIDATION_ERROR(error.details[0].message)
            )
          );

      const salt = await bcrypt.genSalt(10);
      const appleId = await bcrypt.hash(userIdentifier, salt);

      const fullName = req.body.fullName;
      user = new User({
        fullName: fullName,
        email: email,
        appleId: appleId,
        "metadata.signupType": stringConstants.signupType.APPLE,
      });
    } else {
      const role = user.role;
      // Cannot use this route for admin login
      if (role !== stringConstants.role.USER || role !== user.role) {
        //   Forbidden resource
        return res
          .status(403)
          .send(
            createResObject(
              false,
              {},
              stringConstants.FORBIDDEN_RESOURCE,
              errorObjects.FORBIDDEN_RESOURCE
            )
          );
      }
      schema = Joi.object({
        fullName: Joi.string(),
        userIdentifier: Joi.string().required(), // Already checked in middleware
        osType: Joi.string()
          .valid(
            stringConstants.osType.ANDROID,
            stringConstants.osType.iOS,
            stringConstants.osType.LINUX,
            stringConstants.osType.MAC_OS,
            stringConstants.osType.WINDOWS
          )
          .required(),
        deviceToken: Joi.string().required(),
      });

      const { error } = schema.validate(req.body);
      if (error) {
        return res
          .status(400)
          .send(
            createResObject(
              false,
              {},
              stringConstants.REQUEST_VALIDATION_FAILED,
              errorObjects.REQUEST_VALIDATION_ERROR(error.details[0].message)
            )
          );
      }

      const isValid = await bcrypt.compare(
        req.body.userIdentifier,
        user.appleId ? user.appleId : "default"
      );

      if (!isValid) {
        return res
          .status(400)
          .send(
            createResObject(
              false,
              {},
              stringConstants.APPLE_ID_DOES_NOT_MATCH_EMAIL,
              errorObjects.APPLE_ID_DOES_NOT_MATCH_EMAIL
            )
          );
      }
    }

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    if (req.body.claimStore) {
      let store = await Store.findById(req.body.claimStore);
      store.user = user;
      await store.save();
    }

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

/**
 * Sign in with ebay
 */
router.post(
  "/sign-in-with-ebay",
  [wrongSigninLimiter, appAuth, validate(authValidation.signInWithEbay)],
  async (req, res) => {
    const accessToken = req.header(stringConstants.EBAY_ACCESS_TOKEN);
    const reqFullName = req.body.fullName;
    const reqEmail = req.body.email;
    const accountType = req.body.accountType;
    const osType = req.body.osType;
    const deviceToken = req.body.deviceToken;
    let firstSignin = false;

    const authorizationHeader = `Bearer ${accessToken}`;

    try {
      const { body } = await got(
        config.get(stringConstants.ebayUrlNames.EBAY_GET_USER),
        {
          headers: {
            Authorization: authorizationHeader,
          },
          responseType: "json",
        }
      );

      switch (accountType) {
        case stringConstants.ebayAccType.BUSINESS_ACCOUNT:
          if (
            reqFullName !== body.businessAccount.name ||
            reqEmail !== body.businessAccount.email
          ) {
            SimpleLogger.error(new Error("Name or email do not match token"));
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
          break;
        case stringConstants.ebayAccType.INDIVIDUAL_ACCOUNT:
          const fullName = `${body.individualAccount.firstName} ${body.individualAccount.lastName}`;
          if (
            reqFullName !== fullName ||
            reqEmail !== body.individualAccount.email
          ) {
            SimpleLogger.error(new Error("Name or email do not match token"));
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
          break;

        default:
          // Should never reach this as validation will already be done by Joi
          break;
      }
    } catch (error) {
      SimpleLogger.error(error);
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.UNSUSPECTED_ERROR,
            errorObjects.UNSUSPECTED_ERROR(error.message)
          )
        );
    }

    // All checks completed register the user

    // Check if user already exists in the system
    let user = await User.findOne({ email: reqEmail });

    // Check if email already exists but sign up type is not ebay
    if (user && user.metadata.signupType !== stringConstants.signupType.EBAY) {
      return res
        .status(400)
        .send(
          createResObject(
            false,
            {},
            stringConstants.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD,
            errorObjects.USER_ALREADY_SIGNED_UP_WITH_DIFFERENT_METHOD(
              user.metadata.signupType
            )
          )
        );
    }
    // Else proceed with registering or signig user in
    if (!user) {
      firstSignin = true;
      user = new User({
        fullName: reqFullName,
        email: reqEmail,
        "metadata.osType": osType,
        "metadata.signupType": stringConstants.signupType.EBAY,
      });
    } else {
      const role = user.role;

      if (role !== stringConstants.role.USER || role !== user.role) {
        //   Forbidden resource
        return res
          .status(403)
          .send(
            createResObject(
              false,
              {},
              stringConstants.FORBIDDEN_RESOURCE,
              errorObjects.FORBIDDEN_RESOURCE
            )
          );
      }
    }

    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.header(stringConstants.AUTH_TOKEN_STRING, authToken.token);
    res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

    user.refreshToken = refreshToken.token;
    user.metadata.osType = osType;
    user.addDeviceToken(deviceToken);
    user = await user.save();

    const returnObject = {
      ...user.getUserBasicInfo(),
      authTokenExpiry: authToken.expiry,
      refreshTokenExpiry: refreshToken.expiry,
      firstSignin,
    };

    return res.send(
      createResObject(
        true,
        { user: returnObject },
        stringConstants.SIGN_IN_SUCCESSFUL
      )
    );
  }
);

router.post(
  "/sign-out",
  [appAuth, auth, validate(authValidation.signOut)],
  async (req, res) => {
    const deviceToken = req.body.deviceToken;
    const userId = req.user._id;

    let user = await User.findById(userId);
    // User exists or not will be checked in auth middleware
    user.removeToken(deviceToken);

    user = await user.save();

    user = user.getUserBasicInfo();

    return res.send(
      createResObject(true, { user }, stringConstants.SIGNED_OUT_SUCCESSFULLY)
    );
  }
);

router.get("/check-auth-token", appAuth, (req, res) => {
  const token = req.header(stringConstants.AUTH_TOKEN_STRING);
  if (!token) {
    return res
      .status(400)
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
    jwt.verify(token, process.env.JWT_PRIATE_KEY);
  } catch (err) {
    SimpleLogger.error(err);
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

  return res.send(createResObject(true, {}, stringConstants.AUTH_TOKEN_VALID));
});

router.get("/renew-auth-token", appAuth, async (req, res) => {
  let user, token, refreshToken, refreshDecoded;

  token = req.header(stringConstants.AUTH_TOKEN_STRING);
  refreshToken = req.header(stringConstants.REFRESH_TOKEN_STRING);

  if (!token) {
    return res
      .status(400)
      .send(
        createResObject(
          false,
          {},
          stringConstants.NO_AUTH_TOKEN_FOUND,
          errorObjects.NO_AUTH_TOKEN_FOUND
        )
      );
  }

  if (!refreshToken) {
    return res
      .status(400)
      .send(
        createResObject(
          false,
          {},
          stringConstants.NO_REFRESH_TOKEN_FOUND,
          errorObjects.NO_REFRESH_TOKEN_FOUND
        )
      );
  }

  try {
    user = jwt.verify(token, process.env.JWT_PRIATE_KEY);
  } catch (err) {
    SimpleLogger.error(err);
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

  try {
    refreshDecoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_KEY);
  } catch (err) {
    SimpleLogger.error(err);
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.REFRESH_TOKEN_INVALID_OR_EXPIRED,
          errorObjects.REFRESH_TOKEN_INVALID_OR_EXPIRED
        )
      );
  }

  user = await User.findById(user._id);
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

  const savedRefreshToken = user.refreshToken;
  if (!savedRefreshToken)
    return res
      .status(404)
      .send(
        createResObject(
          false,
          {},
          stringConstants.NO_REFRESH_TOKEN_FOUND_FOR_USER,
          errorObjects.NO_REFRESH_TOKEN_FOUND_FOR_USER
        )
      );

  if (
    savedRefreshToken !== refreshToken ||
    user._id.toString() !== refreshDecoded._id
  ) {
    // Remove in production
    SimpleLogger.debug("Saved Token", savedRefreshToken);
    SimpleLogger.debug("Refresh Token", refreshToken);
    SimpleLogger.debug("User ID", user._id.toString());
    SimpleLogger.debug("Decoded User ID", refreshDecoded._id);
    return res
      .status(401)
      .send(
        createResObject(
          false,
          {},
          stringConstants.REFRESH_TOKEN_INVALID_OR_EXPIRED +
            "(Refresh token does not match saved token or ID in refresh token does not match user ID)",
          errorObjects.REFRESH_TOKEN_INVALID_OR_EXPIRED
        )
      );
  }

  token = user.generateAuthToken();
  refreshToken = user.generateRefreshToken();

  res.header(stringConstants.AUTH_TOKEN_STRING, token.token);
  res.header(stringConstants.REFRESH_TOKEN_STRING, refreshToken.token);

  const userId = user._id;
  user = await User.findByIdAndUpdate(
    userId,
    { $set: { refreshToken: refreshToken.token } },
    { new: true }
  );

  return res.send(
    createResObject(
      true,
      {
        authTokenExpiry: token.expiry,
        refreshTokenExpiry: refreshToken.expiry,
      },
      stringConstants.FETCH_SUCESSFUL
    )
  );
});

router.post(
  "/send-sms-otp",
  [appAuth, validate(authValidation.sendVerifySmsOtp), auth],
  authController.sendSmsOTP
);

router.patch(
  "/verify-sms-otp",
  [appAuth, auth, validate(authValidation.valVerifySmsOtp)],
  authController.verifySmsOtp
);

router.get("/genders", [appAuth, auth], authController.getSupportedGenderList);

// router.post(
//   "/google/token",
//   (req, res, next) => {
//     passport.authenticate(
//       "google-token",
//       {
//         session: false,
//       },
//       (e, user, info) => {
//         if (e) {
//           req.errorMessage = JSON.stringify(e);
//         } else {
//           req.errorMessage = info && info.message;
//         }
//         req.user = user;
//         next();
//       }
//     )(req, res, next);
//   },
//   authController.socialGoFbTokenSignin
// );

// router.get(
//   "/facebook/token",
//   (req, res, next) => {
//     passport.authenticate(
//       "facebook-token",
//       {
//         session: false,
//       },
//       (e, user, info) => {
//         if (e) {
//           req.errorMessage = JSON.stringify(e);
//         } else {
//           req.errorMessage = info && info.message;
//         }
//         req.user = user;
//         next();
//       }
//     )(req, res, next);
//   },
//   authController.socialGoFbTokenSignin
// );

module.exports = router;
