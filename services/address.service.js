const httpStatus = require("http-status");
const { Address } = require("../mongoose-models/address.model");
const ApiError = require("../util/ApiError");

const getAddressByIdAndUserId = async (addressId, userId) => {
  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  });
  if (!address) throw new ApiError(httpStatus.NOT_FOUND, "Address not found");
  return address;
};

const getDefaultAddress = async (userId) => {
  const address = await Address.findOne({
    user: userId,
    isDefaultAddress: true,
  });
  if (!address)
    throw new ApiError(httpStatus.NOT_FOUND, "No default address found");
  return address;
};

module.exports = {
  getAddressByIdAndUserId,
  getDefaultAddress,
};
