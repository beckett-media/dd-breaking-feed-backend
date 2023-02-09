const express = require("express");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const saleItemValidation = require("../validations/saleItem.validation");
const { saleItemController } = require("../controllers");
const router = express.Router();

router
  .route("/")
  .post(
    validate(saleItemValidation.createSaleItem),
    auth,
    saleItemController.createSaleItem
  )
  .get(
    validate(saleItemValidation.getSaleItems),
    auth,
    saleItemController.getSaleItems
  );

router
  .route("/:saleItemId")
  .get(
    validate(saleItemValidation.getSaleItemById),
    auth,
    saleItemController.getSaleItemById
  )
  .patch(
    validate(saleItemValidation.updateSaleItem),
    auth,
    saleItemController.updateSaleItem
  )
  .delete(
    validate(saleItemValidation.deleteSaleItem),
    auth,
    saleItemController.deleteSaleItem
  );

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Sale Item Api
 *   description: Api to create, update, delete, get sale item by id and get all sale items
 */

/**
 * @swagger
 * /sale-item:
 *   post:
 *     summary: Create Sale Item
 *     tags: [Sale Item Api]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       description: One value from team or division is required in case of team or division break type
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - liveBreakId
 *               - itemName
 *               - price
 *               - itemCategory
 *               - breakTypeValue
 *               - description
 *             properties:
 *               liveBreakId:
 *                 type: string
 *                 required: true
 *               itemName:
 *                 type: string
 *                 required: true
 *               price:
 *                 type: number
 *                 required: true
 *                 description: should be greater than zero
 *               itemCategory:
 *                 type: string
 *                 required: true
 *                 enum: ["Baseball", "Hockey", "Football", "Basketball", "Soccer", "F1", "Celebrity", "Culture", "Pokemon", "Magic The Gathering"]
 *               teamId:
 *                 type: string
 *                 required: false
 *                 description: This will be teamId and you need to send either teamId or divison based on live break type.
 *               divisionId:
 *                 type: string
 *                 required: false
 *                 description: This will be divisionId and you need to send either teamId or divison based on live break type.
 *               description:
 *                 type: string
 *                 required: true
 *               image:
 *                 type: string
 *                 description: must be url of image
 *             example:
 *               liveBreakId: cLkYnlTcZJ
 *               itemName: Test Item cLkYnlTcZJ
 *               price: 1000
 *               itemCategory: Hockey
 *               teamId: cLkYnlTcZJ
 *               description: xyz
 *               quantity: 120
 *               image: url_key_goes_here.png (optional)
 */

/**
 * @swagger
 * /sale-item/{saleItemId}:
 *   patch:
 *     summary: Update Sale Item
 *     tags: [Sale Item Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: saleItemId
 *        description: this will be SaleItem Id
 *        required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - itemName
 *               - price
 *               - itemCategory
 *               - breakTypeValue
 *               - description
 *             properties:
 *               itemName:
 *                 type: string
 *                 required: true
 *               price:
 *                 type: number
 *                 required: true
 *                 description: minimum value 1
 *               itemCategory:
 *                 type: string
 *                 required: true
 *                 enum: ["Baseball", "Hockey", "Football", "Basketball", "Soccer", "F1", "Celebrity", "Culture", "Pokemon", "Magic The Gathering"]
 *               teamId:
 *                 type: string
 *                 required: false
 *                 description: This will be teamId and you need to send either teamId or divison based on live break type.
 *               divisionId:
 *                 type: string
 *                 required: false
 *                 description: This will be divisionId and you need to send either teamId or divison based on live break type.
 *               description:
 *                 type: string
 *                 required: true
 *               image:
 *                 type: string
 *                 required: true
 *                 description: must be url of image
 *             example:
 *               itemName: Test Item cLkYnlTcZJ
 *               price: 1000
 *               itemCategory: Hockey
 *               teamId: cLkYnlTcZJ
 *               description: xyz
 *               quantity: 120
 *               image: url_key_goes_here.png (optional)
 */

/**
 * @swagger
 * /sale-item/{saleItemId}:
 *   delete:
 *     summary: Delete Sale Item
 *     tags: [Sale Item Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: saleItemId
 *        description: this will be SaleItem Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /sale-item/{saleItemId}:
 *   get:
 *     summary: Get Sale Item
 *     tags: [Sale Item Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: saleItemId
 *        description: this will be SaleItem Id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *             properties:
 *             example:
 */

/**
 * @swagger
 * /sale-item/:
 *   get:
 *     summary: Retrieve sale items
 *     description: Retrieve sale items
 *     tags: [Sale Item Api]
 *     parameters:
 *       - in: query
 *         name: liveBreakId
 *         description: The id of the break
 *         type: string
 *         required: true
 *       - in: query
 *         name: pageSize
 *         description: The number of items per page
 *         type: integer
 *       - in: query
 *         name: pageNumber
 *         description: The page number
 *         type: integer
 *       - in: query
 *         name: showAvailableToBuy
 *         description: Show only items that are available to buy
 *         type: boolean
 *       - in: query
 *         name: sortBy
 *         description: Sort the items by a specific field
 *         type: string
 *         enum: [field1, field2]
 *     responses:
 *       200:
 *         description: An array of sale items
 */
