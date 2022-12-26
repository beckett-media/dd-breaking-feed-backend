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

router.post(
  "/purchase",
  validate(saleItemValidation.purchaseSaleItem),
  auth,
  saleItemController.purchaseSaleItem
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
 *       description: One value from team or division is required
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - liveBreakId
 *               - itemName
 *               - price
 *               - itemCategory
 *               - itemType
 *               - team
 *               - division
 *               - breakTypeValue
 *               - description
 *               - quantity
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
 *               itemType:
 *                 type: string
 *                 required: true
 *                 description: No validation on item category value
 *               itemCategory:
 *                 type: string
 *                 required: true
 *                 enum: ["Baseball", "Hockey", "Football", "Basketball", "Soccer", "F1", "Celebrity", "Culture", "Pokemon", "Magic The Gathering"]
 *               team:
 *                 type: string
 *                 required: true
 *                 description: This will be teamId and for now you can send either team or divison.
 *               division:
 *                 type: string
 *                 required: true
 *                 description: this will be divisionId and for now you can send either team or divison.
 *               description:
 *                 type: string
 *                 required: true
 *               quantity:
 *                 type: number
 *                 required: true
 *                 description: must be positive integer and minimum 0
 *               image:
 *                 type: string
 *                 description: must be url of image
 *             example:
 *               liveBreakId: cLkYnlTcZJ
 *               itemName: Test Item cLkYnlTcZJ
 *               price: 1000
 *               itemType: Item 1
 *               itemCategory: Hockey
 *               team: cLkYnlTcZJ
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
 *               - liveBreakId
 *               - itemName
 *               - price
 *               - itemCategory
 *               - itemType
 *               - breakTypeValue
 *               - description
 *               - quantity
 *             properties:
 *               liveBreakId:
 *                 type: string
 *                 required: true
 *               itemName:
 *                 type: string
 *                 required: true
 *               itemType:
 *                 type: string
 *                 required: true
 *                 description: No validation on item category type
 *               price:
 *                 type: number
 *                 required: true
 *                 description: minimum value 1
 *               itemCategory:
 *                 type: string
 *                 required: true
 *                 enum: ["Baseball", "Hockey", "Football", "Basketball", "Soccer", "F1", "Celebrity", "Culture", "Pokemon", "Magic The Gathering"]
 *               team:
 *                 type: string
 *                 required: true
 *                 description: This will be teamId and for now you can send either team or divison.
 *               division:
 *                 type: string
 *                 required: true
 *                 description: This will be divisionId and for now you can send either team or divison.
 *               description:
 *                 type: string
 *                 required: true
 *               quantity:
 *                 type: number
 *                 required: true
 *                 description: must be positive integer and minimum 0
 *               image:
 *                 type: string
 *                 required: true
 *                 description: must be url of image
 *             example:
 *               liveBreakId: cLkYnlTcZJ
 *               itemName: Test Item cLkYnlTcZJ
 *               price: 1000
 *               itemType: Item 1
 *               itemCategory: Hockey
 *               team: cLkYnlTcZJ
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
 *
 * @swagger
 * /sale-item:
 *   get:
 *     summary: Get Sale Items for a Live Break
 *     tags: [Sale Item Api]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: liveBreakId
 *         schema:
 *           type: boolean
 *         description: it will be liveBreakId
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: page size will be the number of saleitems you want in one request
 *       - in: query
 *         name: pageNumber
 *         schema:
 *           type: number
 *         description: pageNumber is for pagination, which page you want to get
 *         example: ?liveBreakId=cLkYnlTcZJ&pageSize=10&pageNumber=1
 */
