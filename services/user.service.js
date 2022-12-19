const DUE_DILLY_SERVER_URL = process.env.DUE_DILLY_SERVER_URL;
const request = require("request-promise-native");
const { getErrorObject } = require("../util/utils");

async function updateUser(tokens, requestBody) {
  const authToken = tokens.authToken;
  const appToken = tokens.appToken;

  const options = {
    url: DUE_DILLY_SERVER_URL + "/user/update-info",
    method: "PATCH",
    headers: {
      "x-auth-token": authToken,
      "x-app-token": appToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  };
  try {
    let body = await request(options);
    const responseData = JSON.parse(body);
    return responseData.data.user;
  } catch (e) {
    try {
      return {
        success: false,
        user: JSON.parse(e.error),
      };
    } catch (e) {
      return {
        success: false,
        user: getErrorObject(e.message),
      };
    }
  }
}

module.exports = { updateUser };
