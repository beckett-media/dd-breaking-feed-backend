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

const s3ImageFileCheck = (value, helpers) => {
  if (
    !value.match(
      /^(?:[a-z0-9][a-z0-9-_]*(?:\/[a-z0-9][a-z0-9-_]*)+)+\.(?:jpg|jpeg|png|gif)$/
    )
  ) {
    return helpers.message(
      '"{{#label}}" must be a valid subfolder key and we only allow popular formats (jpg, jpeg, png, gif).'
    );
  }
  return value;
};

const s3PhotoOrVideoFileCheck = (value, helpers) => {
  if (
    !value.match(
      /^(?:[a-z0-9][a-z0-9-_]*(?:\/[a-z0-9][a-z0-9-_]*)+)+\.(?:jpg|jpeg|png|gif|mp4|avi|mkv|mov)$/
    )
  ) {
    return helpers.message(
      '"{{#label}}" must be a valid subfolder key and we only allow popular formats (jpg, jpeg, png, gif, mp4, avi, mkv, mov).'
    );
  }
  return value;
};

const s3VideoFileCheck = (value, helpers) => {
  if (
    !value.match(
      /^(?:[a-z0-9][a-z0-9-_]*(?:\/[a-z0-9][a-z0-9-_]*)+)+\.(?:mp4|avi|mkv|mov)$/
    )
  ) {
    return helpers.message(
      '"{{#label}}" must be a valid subfolder key and allow popular formats (mp4, avi, mkv, mov).'
    );
  }
  return value;
};

module.exports = {
  mongoObjectId,
  parseObjectId,
  s3ImageFileCheck,
  s3VideoFileCheck,
  s3PhotoOrVideoFileCheck,
};
