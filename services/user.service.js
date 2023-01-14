const { User } = require("../mongoose-models/user.model");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");
const ApiError = require("../util/ApiError");

const isUserNameExist = async (username) => {
  let user = await User.findOne({ username });
  if (user) {
    return true;
  }
  return false;
};

const findUserById = async (id) => {
  let user = await User.findById(id);
  if (user) {
    return user;
  }
  throw new ApiError(
    404,
    stringConstants.USER_ID_DOEST_NOT_EXISTS,
    errorObjects.USER_ID_DOEST_NOT_EXISTS
  );
};

/**
 * Update user
 * @param {ObjectId} user
 * @param {Object} updateBody
 * @returns {Promise<User>}
 */
const updateUser = async (user, updateBody) => {
  if (updateBody.username) {
    if (user.username) {
      return {
        isSuccess: false,
        status: 400,
        message: stringConstants.USERNAME_NOT_CHANGEABLE,
        error: errorObjects.USERNAME_ALREADY_TAKEN,
      };
    }

    if (await isUserNameExist(updateBody.username)) {
      return {
        isSuccess: false,
        status: 400,
        message: stringConstants.USERNAME_ALREADY_TAKEN,
        error: errorObjects.USERNAME_ALREADY_TAKEN,
      };
    }
  }

  //profile pic url is not changeable once set
  if (user.profilePicture) {
    delete updateBody.profilePicture;
  }

  Object.assign(user, updateBody);
  await user.save();

  return {
    isSuccess: true,
    status: 200,
    message: stringConstants.UPDATE_SUCCESSFUL,
    data: {
      user: user.getUserBasicInfo(),
    },
  };
};

const getUserBasicPublicInfoByUsername = async (username) => {
  const user = await User.findOne({ username });
  if (user) {
    return user.getUserBasicPublicInfo();
  }
  throw new ApiError(
    404,
    stringConstants.USER_ID_DOEST_NOT_EXISTS,
    errorObjects.USER_ID_DOEST_NOT_EXISTS
  );
};

module.exports = {
  updateUser,
  findUserById,
  getUserBasicPublicInfoByUsername,
};
