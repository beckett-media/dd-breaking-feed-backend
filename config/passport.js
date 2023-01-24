const GoogleTokenStrategy = require("passport-google-token").Strategy;
const FacebookTokenStrategy = require("passport-facebook-token");
const TwitterTokenStrategy = require("passport-twitter-token");

const { User } = require("../mongoose-models/user.model");
const { userService } = require("../services/user.service");
const { stringConstants } = require("../util/constants");

const googleOptions = {
  clientID: process.env.GOOGLE_CLIENT_KEY,
  clientSecret: process.env.GOOGLE_SECRET_KEY,
};

const facebookTokenOptions = {
  clientID: "config.social.facebook.client",
  clientSecret: "config.social.facebook.secret",
  fbGraphVersion: "v3.0",
};

const twitterTokenOptions = {
  consumerKey: "config.twitter.consumerKey",
  consumerSecret: "config.twitter.consumerSecret",
  includeEmail: true,
};

const googleTokenVerify = async (
  _accessToken,
  _refreshToken,
  profile,
  done
) => {
  try {
    const { email, name, id } = profile._json;
    if (!email) {
      return done(null, false, {
        message: "Email Required. Email not returned by google.",
      });
    }
    let user = await User.findOne({ email });
    if (!user) {
      user = await userService.createUser({
        email,
        name,
        signupType: stringConstants.signupType.GOOGLE,
        socialId: id,
        isEmailVerified: true,
      });
      done(null, user);
    } else if (user.signupType !== stringConstants.signupType.GOOGLE) {
      done(null, false, {
        message: "Email already in use with different signin method.",
      });
    } else {
      done(null, user);
    }
  } catch (error) {
    done(error, false);
  }
};

const facebookTokenVerify = async (
  _accessToken,
  _refreshToken,
  profile,
  done
) => {
  try {
    const { email, name, id } = profile._json;
    if (!email) {
      return done(null, false, {
        message: "Email Required. Email not returned by facebook.",
      });
    }
    let user = await User.findOne({ email });
    if (!user) {
      user = await userService.createUser({
        email,
        name,
        signupType: stringConstants.signupType.FACEBOOK,
        socialId: id,
        isEmailVerified: true,
      });
      done(null, user);
    } else if (user.signupType !== stringConstants.signupType.FACEBOOK) {
      done(null, false, {
        message: "Email already in use with different signin method.",
      });
    } else {
      done(null, user);
    }
  } catch (error) {
    done(error, false);
  }
};

const twitterTokenVerify = async (
  _accessToken,
  _refreshToken,
  profile,
  done
) => {
  try {
    const { email, name, id } = profile._json;
    const fullName = name.split(" ");
    if (!email) {
      return done(null, false, {
        message: "Email Required. Email not returned by twitter.",
      });
    }
    let user = await User.findOne({ email });
    if (!user) {
      user = await userService.createUser({
        email,
        firstName: fullName[0],
        lastName: fullName[1],
        signupType: stringConstants.signupType.TWITTER,
        socialId: id,
        isEmailVerified: true,
      });
      done(null, user);
    } else if (user.signupType !== stringConstants.signupType.TWITTER) {
      done(null, false, {
        message: "Email already in use with different signin method.",
      });
    } else {
      done(null, user);
    }
  } catch (error) {
    done(error, false);
  }
};

const googleTokenStrategy = new GoogleTokenStrategy(
  googleOptions,
  googleTokenVerify
);
const facebookTokenStrategy = new FacebookTokenStrategy(
  facebookTokenOptions,
  facebookTokenVerify
);
const twitterTokenStrategy = new TwitterTokenStrategy(
  twitterTokenOptions,
  twitterTokenVerify
);

module.exports = {
  googleTokenStrategy,
  facebookTokenStrategy,
  twitterTokenStrategy,
};
