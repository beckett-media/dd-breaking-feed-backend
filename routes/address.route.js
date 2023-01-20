const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const appAuth = require("../middlewares/authenticateApp");

const validate = require("../middlewares/validate");
const {
  valAddress,
  valAddressUpdate,
} = require("../validations/address.validation");

const { Address } = require("../mongoose-models/address");
const { createResObject } = require("../util/utilFunctions");
const { stringConstants } = require("../util/constants");
const { errorObjects } = require("../util/errorObjects");

/**
 * Route to get all addresses by user
 */
router.get("/", [appAuth, auth], async (req, res) => {
  const addresses = await Address.find({ user: req.user._id });
  return res.send(
    createResObject(true, addresses, stringConstants.FETCH_SUCESSFUL)
  );
});

/**
 * POST route to add a address
 */

router.post("/add", [appAuth, auth, validate(valAddress)], async (req, res) => {
  if (req.body.isDefaultAddress) {
    await Address.updateMany(
      { user: req.user._id },
      { $set: { isDefaultAddress: false } }
    );
  } else {
    const defaultAddress = await Address.findOne({
      user: req.user._id,
      isDefaultAddress: true,
    });
    if (!defaultAddress) {
      req.body.isDefaultAddress = true;
    }
  }

  await Address.create({
    ...req.body,
    user: req.user._id,
  });
  return res.send(
    createResObject(true, {}, stringConstants.ADDRESS_ADD_SUCCESSFULLY)
  );
});

/**
 * POST route to edit a address
 */

router.post(
  "/edit/:addressId",
  [appAuth, auth, validate(valAddressUpdate)],
  async (req, res) => {
    const addressId = req.params.addressId;
    const userId = req.user._id;

    let address = await Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      {
        $set: {
          ...req.body,
        },
      },
      { new: true }
    );

    if (!address) {
      return res
        .status(404)
        .send(
          createResObject(
            false,
            {},
            stringConstants.ADDRESS_ID_NOT_FOUND,
            errorObjects.ADDRESS_ID_NOT_FOUND
          )
        );
    }

    return res.send(
      createResObject(true, address, stringConstants.ADDRESS_EDIT_SUCCESSFULLY)
    );
  }
);

/**
 * POST route to edit a address type
 */

router.patch("/make-default/:addressId", [appAuth, auth], async (req, res) => {
  const addressId = req.params.addressId;
  const userId = req.user._id;

  let address = await Address.findOneAndUpdate(
    { _id: addressId, user: userId },
    {
      $set: {
        isDefaultAddress: true,
      },
    },
    { new: true }
  );

  if (!address) {
    return res
      .status(404)
      .send(
        createResObject(
          false,
          {},
          stringConstants.ADDRESS_ID_NOT_FOUND,
          errorObjects.ADDRESS_ID_NOT_FOUND
        )
      );
  }

  await Address.updateMany(
    { user: userId, _id: { $ne: addressId }, isDefaultAddress: true },
    { $set: { isDefaultAddress: false } }
  );

  return res.send(
    createResObject(true, address, stringConstants.ADDRESS_EDIT_SUCCESSFULLY)
  );
});

/**
 * DELETE route to remove a address
 */

router.delete("/remove/:addressId", [appAuth, auth], async (req, res) => {
  const addressId = req.params.addressId;
  const userId = req.user._id;

  // find and remove address by id and user id from database only if it is not default address
  const address = await Address.findOneAndRemove({
    _id: addressId,
    user: userId,
    isDefaultAddress: false,
  });

  if (!address) {
    return res
      .status(400)
      .send(
        createResObject(
          false,
          {},
          stringConstants.ADRESS_NOT_FOUND_OR_DEFAULT,
          errorObjects.ADRESS_NOT_FOUND_OR_DEFAULT
        )
      );
  }

  return res.send(
    createResObject(true, {}, stringConstants.ADDRESS_REMOVE_SUCCESSFULLY)
  );
});

module.exports = router;
