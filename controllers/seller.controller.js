const { stringConstants } = require("../util/constants");
const { createResObject } = require("../util/utilFunctions");
const sellerService = require("../services/seller.service");

const getSellerSignupRules = async (_req, res) => {
  const sellerRules = await sellerService.getSellerSignupRules();
  res
    .status(200)
    .send(
      createResObject(
        true,
        { sellerRules, updatedAt: "2022-12-17T04:23:17.452Z" },
        stringConstants.FETCH_SUCESSFUL
      )
    );
};

const sellerVerification = async (req, res) => {
  const sellerVerification = await sellerService.sellerVerification(
    req.user,
    req.body
  );
  res
    .status(200)
    .send(
      createResObject(
        true,
        { sellerVerification },
        stringConstants.UPDATE_SUCCESSFUL
      )
    );
};

const updateStatus = async (req, res) => {
  const status = await sellerService.updateStatus(
    req.params.id,
    req.body.status
  );
  res
    .status(200)
    .send(
      createResObject(true, { ...status }, stringConstants.UPDATE_SUCCESSFUL)
    );
};

const addSellerReturnAddress = async (req, res) => {
  await sellerService.addSellerReturnAddress(req.user, req.body);
  res
    .status(200)
    .send(createResObject(true, {}, stringConstants.UPDATE_SUCCESSFUL));
};

const addSellerBankAccount = async (req, res) => {
  await sellerService.addSellerBankAccount(req.user, req.body);
  res
    .status(200)
    .send(createResObject(true, {}, stringConstants.UPDATE_SUCCESSFUL));
};

const addAdditionalInfo = async (req, res) => {
  await sellerService.addAdditionalInfo(req.user, req.body);
  res
    .status(200)
    .send(createResObject(true, {}, stringConstants.UPDATE_SUCCESSFUL));
};

module.exports = {
  getSellerSignupRules,
  sellerVerification,
  updateStatus,
  addSellerReturnAddress,
  addAdditionalInfo,
  addSellerBankAccount,
};
