const path = require('path');
const dotenv = require("dotenv");
const validate = require('./middlewares/validate');
const liveBreakValidation = require('./validation/liveBreak.validation');

console.log(path.join(__dirname, `/.env.${process.env.NODE_ENV}`));
dotenv.config({ path: path.join(__dirname, `/.env.${process.env.NODE_ENV}`) });


const PARSE_MASTER_KEY = process.env.PARSE_MASTER_KEY;
const PARSE_APP_ID = process.env.PARSE_APP_ID;
const PARSE_SERVER_URL = process.env.PARSE_SERVER_URL;
const IVS_ENDPOINT = process.env.IVS_ENDPOINT;

const Parse = require('parse/node').Parse;
const app = require('express')();

const http = require('http');
const bodyParser = require('body-parser');
const errorHandler = require('./middlewares/errorHandler');
const makeResponse = require('./middlewares/makeResponse');
const validateReq = require('./validation/validateReq');
const { getErrorObject } = require('./util/utils');
const updateUserWebhook = require('./services/updateUserWebhook');
const updateBreakInfo = require('./services/updateBreakInfo');
const startLiveBreak = require('./services/startLiveBreak');
const stopLiveStream = require('./services/stopLiveStream');
const createLiveBreak = require('./services/createLiveBreak');
const updateLiveBreak = require('./services/updateLiveBreak');
const deleteLiveBreak = require('./services/deleteLiveBreak');
const getLiveBreaks = require('./services/getLiveBreaks');
const getSavedUserBreak = require('./services/getSavedUserBreak');
const sendChatMessage = require('./services/sendChatMessage');
const getChatMessages = require('./services/getChatMessages');
const createSaleItem = require('./services/createSaleItem');
const getBreakSaleItems = require('./services/getBreakSaleItems');
const updateSaleItem = require('./services/updateSaleItem');
const deleteSaleItem = require('./services/deleteSaleItem');
const purchaseSaleItem = require('./services/purchaseSaleItem');
const checkPayment = require('./services/checkPayment');

//Classes
const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");
const ChatMessage = Parse.Object.extend("ChatMessage");
const PurchaseOrder = Parse.Object.extend("PurchaseOrder");

Parse.initialize(PARSE_APP_ID, '', PARSE_MASTER_KEY);
Parse.serverURL = PARSE_SERVER_URL;
Parse.useMasterKey = true;

app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());
app.use(makeResponse);

http.createServer(app).listen(process.env.PORT || 1201, ()=>{
    console.log("Server is live on port: "+ process.env.PORT)
});

function sendResponse(data, res) {
    res.json(data);
}

app.post('/api', async function(req, res, next) {
    try {
        const appToken = req.headers['x-app-token'];
        const authToken = req.headers['x-auth-token'];
        let clientPayload = req.body;
        validateReq(req, res, next);
        // if (!isValidRequest) return sendResponse(validationPayload, res);
        clientPayload['headers'] = { appToken, authToken };
        const action = req.body.action;
        const liveBreakId = req.body.liveBreakId;
        const chatMessage = req.body.chatMessage;
        switch (action) {
            case "create_live_break": {
                const createResponse = await createLiveBreak(clientPayload, LiveBreak);
                sendResponse(createResponse, res);
                break;
            }
            case "update_live_break":
                const updateBreakResponse = await updateLiveBreak(clientPayload, Parse);
                sendResponse(updateBreakResponse, res);
                break;
            case "start_live_break":
                if (liveBreakId !== undefined) {
                    const startResponse = await startLiveBreak(clientPayload, LiveBreak);
                    sendResponse(startResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "stop_live_break":
                if (liveBreakId !== undefined) {
                    const stopResponse = await stopLiveStream(liveBreakId, Parse);
                    sendResponse(stopResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "delete_live_break":
                if (liveBreakId !== undefined) {
                    const deleteBreakResponse = await deleteLiveBreak(clientPayload, Parse);
                    sendResponse(deleteBreakResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "get_live_breaks":
                const pageSize = req.body.pageSize;
                const pageNumber = req.body.pageNumber;
                const liveBreaksResponse = await getLiveBreaks(pageSize, pageNumber, Parse);
                sendResponse(liveBreaksResponse, res);
                break;
            case "get_saved_user_break":
                const savedUserBreakResponse = await getSavedUserBreak(clientPayload, Parse);
                sendResponse(savedUserBreakResponse, res);
                break;
            case "send_chat_message":
                if (liveBreakId !== undefined && chatMessage !== undefined) {
                    const sendChatResponse = await sendChatMessage(clientPayload, LiveBreak, ChatMessage);
                    sendResponse(sendChatResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid parameters provided'), res);
                }
                break;
            case "get_chat_messages":
                if (liveBreakId !== undefined ) {
                    let payload = {
                        liveBreakId: liveBreakId
                    };
                    const pageSize = req.body.pageSize;
                    const pageNumber = req.body.pageNumber;
                    const chatMessagesResponse = await getChatMessages(payload, pageSize, pageNumber, LiveBreak, Parse);
                    sendResponse(chatMessagesResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid parameters provided'), res);
                }
                break;
            case "create_sale_item":
                try {
                    const response = await createSaleItem(clientPayload, LiveBreak, SaleItem);
                    sendResponse(response, res);
                } catch (e) {
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "get_break_sale_items":
                if (liveBreakId !== undefined) {
                    const pageSize = req.body.pageSize;
                    const pageNumber = req.body.pageNumber;
                    let payload = {
                        liveBreakId: liveBreakId
                    };
                    const saleItemsResponse = await getBreakSaleItems(payload, pageSize, pageNumber, LiveBreak, Parse);
                    sendResponse(saleItemsResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid parameters provided'), res);
                }
                break;
            case "update_sale_item":
                try {
                    const response = await updateSaleItem(clientPayload, Parse);
                    sendResponse(response, res);
                } catch (e) {
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "delete_sale_item":
                try {
                    const response = await deleteSaleItem(clientPayload, Parse);
                    sendResponse(response, res);
                } catch (e) {
                    const error = {
                        message: e
                    }
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "purchase_sale_item":
                try {
                    const purchaseResponse = await purchaseSaleItem(clientPayload, Parse);
                    sendResponse(purchaseResponse, res);
                }
                catch (e) {
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "update_user_webhook":
                const response = await updateUserWebhook(clientPayload, Parse);
                sendResponse(response, res);
                break;
            case 'aws_webhook':
                const updateBreak = await updateBreakInfo(clientPayload, Parse, LiveBreak);
                sendResponse(updateBreak, res);
            case 'payment':
                const paymentRes = await checkPayment(clientPayload, Parse);
                sendResponse(paymentRes, res);

            default:
                sendResponse(getErrorObject('No Action Passed'), res);
                break;
        }
    } catch (e) {
        console.log(e.message);
        next(e);
    }
});

app.use(errorHandler);

app.get('/', async function (req, res) {
    const headers = req.headers;
});
