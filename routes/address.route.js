const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const appAuth = require("../middlewares/authenticateApp");

const validate = require("../middlewares/validate");
const {
  valAddress,
  valAddressUpdate,
} = require("../validations/address.validation");

const { Address } = require("../mongoose-models/address.model");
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

  const address = await Address.create({
    ...req.body,
    user: req.user._id,
  });
  return res.send(
    createResObject(true, address, stringConstants.ADDRESS_ADD_SUCCESSFULLY)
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
 * POST route to make a address default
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

router.get("/default", [appAuth, auth], async (req, res) => {
  const address = await Address.findOne({
    user: req.user._id,
    isDefaultAddress: true,
  });

  if (!address) {
    return res
      .status(404)
      .send(
        createResObject(
          false,
          {},
          stringConstants.DEFAULT_ADDRESS_NOT_FOUND,
          errorObjects.DEFAULT_ADDRESS_NOT_FOUND
        )
      );
  }

  return res.send(
    createResObject(true, address, stringConstants.FETCH_SUCESSFUL)
  );
});

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Address
 *   description: Api to create, update, delete, get address and make default address
 */

/**
 * @swagger
 * /address:
 *   get:
 *     summary: Get all addresses of current user
 *     tags: [Address]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful operation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         format: ObjectId
 *                       firstName:
 *                         type: string
 *                       lastName:
 *                         type: string
 *                       countryCode:
 *                         type: string
 *                       mobile:
 *                         type: string
 *                       streetAddress:
 *                         type: string
 *                       streetAddress2:
 *                         type: string
 *                       city:
 *                         type: string
 *                       state:
 *                         type: string
 *                       zipcode:
 *                         type: string
 *                       isDefaultAddress:
 *                         type: boolean
 *                       country:
 *                         type: string
 *                 message:
 *                   type: string
 */

/**
 * @swagger
 * /address/add:
 *   post:
 *     summary: Add a new address
 *     tags: [Address]
 *     security:
 *       - AuthToken: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - countryCode
 *               - mobile
 *               - streetAddress
 *               - city
 *               - state
 *               - zipcode
 *               - country
 *             properties:
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               countryCode:
 *                 type: string
 *                 pattern: '^(\+?\d{1,3}|\d{1,4})$'
 *               mobile:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 15
 *                 pattern: '^[0-9]*$'
 *               streetAddress:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               streetAddress2:
 *                 type: string
 *                 maxLength: 250
 *               city:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               state:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               zipcode:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               country:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 70
 *               isDefaultAddress:
 *                 type: boolean
 */

/**
 * @swagger
 * /address/edit/{addressId}:
 *   post:
 *     summary: Edit a address
 *     tags: [Address]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: addressId
 *         in: path
 *         required: true
 *         description: ID of the address to edit
 *         type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - countryCode
 *               - mobile
 *               - streetAddress
 *               - city
 *               - state
 *               - zipcode
 *               - country
 *             properties:
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               countryCode:
 *                 type: string
 *                 pattern: ^(\+?\d{1,3}|\d{1,4})$
 *               mobile:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 15
 *                 pattern: ^[0-9]*$
 *               streetAddress:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               streetAddress2:
 *                 type: string
 *                 maxLength: 250
 *               city:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               state:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               zipcode:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 250
 *               country:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 70
 *             example:
 *               firstName: John
 *               lastName: Doe
 *               countryCode: +1
 *               mobile: 5555550000
 *               streetAddress: 123 Main St
 *               streetAddress2: Apt 4B
 *               city: Anytown
 *               state: Anystate
 *               zipcode: 12345
 *               country: United States
 */

/**
 * @swagger
 * /address/make-default/{addressId}:
 *   patch:
 *     summary: Make a address default
 *     tags: [Address]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *           example: 5f5e5d5c5b5a5958
 */

/**
 * @swagger
 * /address/remove/{addressId}:
 *   delete:
 *     summary: Remove Address
 *     tags: [Address]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address removed successfully
 *       400:
 *         description: Address not found or default address
 */

/**
 * @swagger
 * /default:
 *   get:
 *     summary: Get Default Address
 *     tags: [Address]
 *     security:
 *       - bearerAuth: []
 *       - appAuth: []
 */
