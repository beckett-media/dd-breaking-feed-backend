const mongoObjectId = (value, helpers) => {
  if (!value.match(/^[0-9a-fA-F]{24}$/)) {
    return helpers.message('"{{#label}}" must be a valid mongo id');
  }
  return value;
};

const parseObjectId = (value, helpers) => {
  if (!value.match(/^[a-zA-Z0-9]{10}$/)) {
    return helpers.message('"{{#label}}" must be a valid Parse object ID');
  }
  return value;
};

module.exports = {
  mongoObjectId,
  parseObjectId,
};
