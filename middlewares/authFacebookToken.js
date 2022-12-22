const axios = require('axios');

const authFacebookToken = async (accesstoken) => {
  try {
    const res = await axios({
      url: 'https://graph.facebook.com/me',
      method: 'get',
      params: {
        fields: ['id', 'first_name', 'last_name', 'email'].join(','),
        access_token: accesstoken
      },
    });
    return res.data;
  } catch (e) {
    return {};
  }
};

module.exports = authFacebookToken;
