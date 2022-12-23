const parse = require("parse/node").Parse;

const handleParseServerError = (err) => {
  const { code, message } = err;
  let statusCode = 500;
  switch (code) {
    case parse.Error.INVALID_SESSION_TOKEN:
      statusCode = 401;
      break;
    case parse.Error.OBJECT_NOT_FOUND:
      statusCode = 404;
      break;
    case parse.Error.INVALID_QUERY:
      statusCode = 400;
      break;
    case parse.Error.INVALID_CLASS_NAME:
      statusCode = 400;
      break;
    case parse.Error.MISSING_OBJECT_ID:
      statusCode = 400;
      break;
    case parse.Error.INVALID_KEY_NAME:
      statusCode = 400;
      break;
    case parse.Error.INVALID_POINTER:
      statusCode = 400;
      break;
    case parse.Error.INVALID_JSON:
      statusCode = 400;
      break;
    case parse.Error.COMMAND_UNAVAILABLE:
      statusCode = 400;
      break;
    case parse.Error.NOT_INITIALIZED:
      statusCode = 500;
      break;
    case parse.Error.INCORRECT_TYPE:
      statusCode = 400;
      break;
    case parse.Error.INVALID_CHANNEL_NAME:
      statusCode = 400;
      break;
    case parse.Error.PUSH_MISCONFIGURED:
      statusCode = 500;
      break;
    case parse.Error.OBJECT_TOO_LARGE:
      statusCode = 400;
      break;
    case parse.Error.OPERATION_FORBIDDEN:
      statusCode = 403;
      break;
    case parse.Error.CACHE_MISS:
      statusCode = 404;
      break;
    case parse.Error.INVALID_NESTED_KEY:
      statusCode = 400;
      break;
    case parse.Error.INVALID_FILE_NAME:
      statusCode = 400;
      break;
    case parse.Error.INVALID_ACL:
      statusCode = 400;
      break;
    case parse.Error.TIMEOUT:
      statusCode = 400;
      break;
    case parse.Error.INVALID_EMAIL_ADDRESS:
      statusCode = 400;
      break;
    case parse.Error.DUPLICATE_VALUE:
      statusCode = 400;
      break;
    case parse.Error.INVALID_ROLE_NAME:
      statusCode = 400;
      break;
    default:
      statusCode = 500;
      break;
  }
  return { statusCode, message };
};

module.exports = { handleParseServerError };
