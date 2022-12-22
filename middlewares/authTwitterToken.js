const got = require("got");

const authTwitterToken = async (accesstoken) => {
  try {
    // const data = await axios({
    //   url: `https://api.twitter.com/oauth/authorize?oauth_token=${accesstoken}`,
    //   method: "get",
    // });
    // write above api call using got
    const { data } = await got.get(
      `https://api.twitter.com/oauth/authorize?oauth_token=${accesstoken}`,
      { json: true }
    );
    return data;
  } catch (e) {
    return {};
  }
};

module.exports = authTwitterToken;
