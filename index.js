// http://localhost:3000
// https://api.duedilly.co
const DUE_DILLY_SERVER_URL = "https://api.duedilly.co";
const PARSE_MASTER_KEY = "bfZtXxGqE6S2lsn6EGYRoFXI";
const PARSE_APP_ID = "OdXpLV1BM0DHZhcGgNfISEy1";
const PARSE_SERVER_URL = "https://breaking.duedilly.co/app";
const IVS_ENDPOINT = "https://ivs.us-east-1.amazonaws.com";

const STRIPE_TEST_KEY = "sk_test_51HDEqSDZO5dpgj2Kt2kjlMl4nD5PVtm7XvL342Gwd3z5VthcoECSH1MRd2GIoMvRClZnGov7UzYpjwL0nlRgr7Sg00qK3Gngrr";
const STRIPE_PRODUCTION_KEY = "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";

const Parse = require('parse/node').Parse;
let app = require('express')();
const AWS = require('aws-sdk');
const { IvsClient, BatchGetChannelCommand, CreateChannelCommand, ListChannelsCommand, StopStreamCommand, DeleteChannelCommand, GetChannelCommand, DeleteStreamKeyCommand } = require("@aws-sdk/client-ivs");

const http = require('http');
const qs = require('querystring');
const fs = require('fs');
const bodyParser = require('body-parser');
const request = require('request-promise-native');
const stripe = require('stripe')(STRIPE_PRODUCTION_KEY);
const errorHandler = require('./middlewares/errorHandler');
const makeResponse = require('./middlewares/makeResponse');
const validateReq = require('./validation/validateReq');
const { getErrorObject, getSuccessObject } = require('./util/utils');

//Classes
const Auction = Parse.Object.extend("Auction");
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

http.createServer(app).listen(1201);

function sendResponse(data, res) {
    res.json(data);
}

app.post('/api', async function(req, res, next) {
    try {
        const appToken = req.headers['x-app-token'];
        const authToken = req.headers['x-auth-token'];
        let clientPayload = req.body;
        const { isValidRequest, validationPayload } = validateReq(req);
        if (!isValidRequest) return sendResponse(validationPayload, res);
        clientPayload["headers"] = {appToken: appToken, authToken: authToken};
        const action = req.body.action;
        const liveBreakId = req.body.liveBreakId;
        const page = req.body.queryPage;
        const chatMessage = req.body.chatMessage;
        switch (action) {
            case "create_live_break": {
                const createResponse = await createLiveBreak(clientPayload);
                sendResponse(createResponse, res);
                break;
            }
            case "update_live_break":
                const updateBreakResponse = await updateLiveBreak(clientPayload);
                sendResponse(updateBreakResponse, res);
                break;
            case "start_live_break":
                if (liveBreakId !== undefined) {
                    const startResponse = await startLiveBreak(clientPayload);
                    sendResponse(startResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "stop_live_break":
                if (liveBreakId !== undefined) {
                    const stopResponse = await stopLiveStream(liveBreakId);
                    sendResponse(stopResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "delete_live_break":
                if (liveBreakId !== undefined) {
                    const deleteBreakResponse = await deleteLiveBreak(clientPayload);
                    sendResponse(deleteBreakResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid liveBreakId provided'), res);
                }
                break;
            case "get_live_breaks":
                const pageSize = req.body.pageSize;
                const pageNumber = req.body.pageNumber;
                const liveBreaksResponse = await getLiveBreaks(pageSize, pageNumber);
                sendResponse(liveBreaksResponse, res);
                break;
            case "get_saved_user_break":
                const savedUserBreakResponse = await getSavedUserBreak(clientPayload);
                sendResponse(savedUserBreakResponse, res);
                break;
            case "send_chat_message":
                if (liveBreakId !== undefined && chatMessage !== undefined) {
                    const sendChatResponse = await sendChatMessage(clientPayload);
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
                    const chatMessagesResponse = await getChatMessages(payload, pageSize, pageNumber);
                    sendResponse(chatMessagesResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid parameters provided'), res);
                }
                break;
            case "create_sale_item":
                try {
                    const response = await createSaleItem(clientPayload);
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
                    const saleItemsResponse = await getBreakSaleItems(payload, pageSize, pageNumber);
                    sendResponse(saleItemsResponse, res);
                } else {
                    sendResponse(getErrorObject('Invalid parameters provided'), res);
                }
                break;
            case "update_sale_item":
                try {
                    const response = await updateSaleItem(clientPayload);
                    sendResponse(response, res);
                } catch (e) {
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "delete_sale_item":
                try {
                    const response = await deleteSaleItem(clientPayload);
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
                    const purchaseResponse = await purchaseSaleItem(clientPayload);
                    sendResponse(purchaseResponse, res);
                }
                catch (e) {
                    sendResponse(getErrorObject(e.message), res);
                }
                break;
            case "update_user_webhook":
                const response = await updateUserWebhook(clientPayload);
                sendResponse(response, res);
                break;
            case 'aws_webhook':
                const updateBreak = await updateBreakInfo(clientPayload);
                sendResponse(updateBreak, res);
            default:
                sendResponse(getErrorObject('No Action Passed'), res);
                break;
        }
    } catch (e) {
        next(e);
    }
});

app.use(errorHandler);

//purchaseSaleItem({user:{username:"dextertalbert"}, objectId:"cxVsHsfOC8" });

async function purchaseSaleItem(payload) {
    const { success, user } = await getUser(payload);
    if (!success) return user;
    const userName = user.username;

    const objectId = payload.objectId;
    const saleItem = await getSaleItem(objectId);
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    const liveBreak = saleItem.get("liveBreak");
    if (soldDate !== undefined) {
        throw new Error("This item has already been sold!");
    }
    if (pendingBuyerId !== undefined) {
        //This item is already going through payment process
        if (pendingBuyerId !== userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new Error("Failed. Someone else has beat you to this item!");
        }
    }
    //This user is now the pending buyer
    saleItem.set("pendingBuyerId", userName);
    await saleItem.save();
    if (liveBreak !== undefined) {
        const hasSoldItems = liveBreak.get("soldItems");
        if (!hasSoldItems) {
            liveBreak.set("soldItems", true);
            await liveBreak.save();
        }
    }
    //Now we can charge the user with stripe
    try {
        const paymentResponse = await processPayment(user, saleItem);
        return getSuccessObject(paymentResponse);
    } catch (e) {
        saleItem.unset("pendingBuyerId");
        await liveBreak.save();
        return getSuccessObject(paymentResponse);
    }


    //Send receipt to buyer

    //Send notice to seller
}

//processPayment();

async function processPayment(user, saleItem) {
    const customerId = await getStripeCustomer(user.email);
    const card = await getStripeCard(customerId);
    const billingAddress = card.billing_details.address;
    const price = saleItem.get("price");

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: parseInt(price),
            currency: 'usd',
            payment_method_types: ['card'],
            customer: customerId,
            payment_method: card.id,
            confirmation_method: 'automatic',
            confirm: true
        });
        const now = new Date();
        saleItem.set("buyerId", user.username);
        saleItem.set("soldDate", now);
        saleItem.set("paymentId", paymentIntent.id);
        await saleItem.save();
        //
        return {
            status: 'success'
        };
    } catch (err) {
        return {
            status: 'error',
            message: err.message
        };
    }
}

async function createPurchaseOrder(user, saleItem) {
    let purchaseOrder = new PurchaseOrder();
    let price = saleItem.get("price");
    const formattedPrice = ((price) / 100).toFixed(2);
}

async function sendReceipts() {

}

async function getStripeCustomer(email) {
    try {
        const customer = await stripe.customers.list( {
            email: email,
            limit: 1
        });
        if(customer.data.length !== 0){
            return customer.data[0].id;
        }
    } catch (e) {
        return (e);
    }
}

async function getStripeCard(customerId) {
    let cardList = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card'
    });
    return cardList.data[0];
}

async function createSaleItem(payload) {
    let { success, user } = await getUser(payload);
    if (!success) return user;
    const listedDate = new Date();
    const liveBreakId = payload.liveBreakId;
    const sellerId = user.username;
    const userId = user.userId;
    const itemName = payload.itemName;
    const price = Number(payload.price);
    if (liveBreakId !== undefined && sellerId !== undefined && itemName !== undefined && price !== undefined) {
        let liveBreak = new LiveBreak();
        liveBreak.id = liveBreakId;
        let saleItem = new SaleItem();
        saleItem.set("itemName", itemName);
        saleItem.set("price", price);
        saleItem.set("liveBreak", liveBreak);
        saleItem.set("available", true);
        saleItem.set("listedDate", listedDate);
        saleItem.set("sellerId", sellerId);
        saleItem.set("userId", userId);
        try {
            await saleItem.save();
            return getSuccessObject({});
        } catch (e) {
            console.log("Error creating sale item: " + e);
            throw new Error("Error creating sale item: " + e);
        }
    } else {
        throw new Error("Invalid payload.");
    }
}

async function updateSaleItem(payload) {
    const { success, user } = await getUser(payload);
    if (!success) return user;
    if (user === undefined) {
        throw new Error("Failed to authenticate user.");
    }
    const objectId = payload.liveBreakId;
    if (objectId === undefined) {
        throw new Error("Missing objectId");
    }
    const saleItem = await getSaleItem(objectId);
    if (saleItem === undefined) {
        throw new Error("Item does not exist.");
    }
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    if (soldDate !== undefined) {
        throw new Error("This item has already been sold!");
    }
    if (pendingBuyerId !== undefined) {
        //This item is already going through payment process
        if (pendingBuyerId !== userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new Error("This item is pending a purchase.");
        }
    }
    const itemName = payload.itemName;
    if (itemName !== undefined) {
        saleItem.set("itemName", itemName);
    }
    const price = Number(payload.price);
    if (price !== undefined) {
        saleItem.set("price", price);
    }
    try {
        await saleItem.save();
        return getSuccessObject({});
    } catch (e) {
        console.log("Error creating sale item: " + e);
        throw new Error("Error creating sale item: " + e);
    }
}

async function deleteSaleItem(payload) {
    const { success, user } = await getUser(payload);
    if (!success) return user;
    if (user === undefined) {
        throw new Error("Failed to authenticate user.");
    }
    const objectId = payload.liveBreakId;
    if (objectId === undefined) {
        throw new Error("Missing objectId");
    }
    const saleItem = await getSaleItem(objectId);
    if (saleItem === undefined) {
        throw new Error("Item does not exist.");
    }
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    if (soldDate !== undefined) {
        throw new Error("This item has already been sold!");
    }
    if (pendingBuyerId !== undefined) {
        //This item is already going through payment process
        if (pendingBuyerId !== userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new Error("This item is pending a purchase.");
        }
    }
    try {
        await saleItem.destroy();
        return getSuccessObject({});
    } catch (e) {
        console.log("Error deleting sale item: " + e);
        throw new Error("Error deleting sale item: " + e);
    }
}

async function getBreakSaleItems(payload, pageSize, pageNumber) {
    const liveBreakId = payload.liveBreakId;
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    let query = new Parse.Query('SaleItem');
    query.equalTo("liveBreak", liveBreak);
    query.descending("listedDate");
    query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await query.find( {useMasterKey: true});
        let saleItems = queryResult.map(function(saleItem) {
            const listedDateObject = saleItem.get("listedDate");
            const soldDateObject = saleItem.get("soldDate");
            const listedDate = parseInt(listedDateObject.getTime() / 1000);
            if (soldDateObject !== undefined) {
                const soldDate = parseInt(soldDateObject.getTime() / 1000);
                saleItem.set("soldDate", soldDate);
            }
            saleItem.set("listedDate", listedDate);
            return saleItem.toJSON();
        });
        return getSuccessObject(saleItems);
    } catch (error) {
        throw new Error(error.message);
    }
}

async function getSaleItem(objectId) {
    let query = new Parse.Query('SaleItem');
    query.equalTo("objectId", objectId);
    try {
        let queryResult = await query.find({useMasterKey: true});
        const saleItem = queryResult[0];
        if (saleItem !== undefined) {
            return saleItem;
        } else {
            return undefined;
        }
    } catch (error) {
        throw new Error(error.message);
    }
}

app.get('/', async function (req, res) {
    const headers = req.headers;
});

async function createLiveBreak(payload) {
    //Creating a live break also creates a channel
    let startDateTimestamp = payload.startDate;
    let title = payload.title;
    try {
        let { success, user: userObject } = await getUser(payload);
        if (!success) return userObject;
        let profilePic = userObject.profilePicture;
        let channel = await createChannel(userObject.username);
        let liveBreak = new LiveBreak();
        if (profilePic !== undefined) {
            liveBreak.set("sellerImageUrl", profilePic);
        }
        liveBreak.set("title", title);
        liveBreak.set("userId", userObject.id);
        liveBreak.set("sellerId", userObject.username);
        liveBreak.set("playbackUrl", channel.playbackUrl);
        liveBreak.set("streamKey", channel.streamKey);
        liveBreak.set("ingestServer", channel.ingestServer);
        liveBreak.set("arn", channel.arn);
        liveBreak.set("isLive", false);
        liveBreak.set("soldItems", false);
        if (startDateTimestamp !== undefined) {
            let startDate = new Date(startDateTimestamp * 1000);
            liveBreak.set("startDate", startDate);
        }
        try {
            await liveBreak.save();
            liveBreak.set("liveBreakId", liveBreak.id);
            if (startDateTimestamp !== undefined) {
                liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
            }
            return getSuccessObject(liveBreak.toJSON());
        } catch (e) {
            console.log("Error creating channel: " + JSON.stringify(e.message));
            throw new Error("Error creating live stream: " + e.message);
        }
    } catch (e) {
        console.log("Error creating channel: " + JSON.stringify(e.message));
        throw new Error("Error creating channel: " + e.message);
    }
}

async function updateLiveBreak(payload) {
    let startDateTimestamp = payload.startDate; //UNIX Timestamp
    const liveBreakId = payload.liveBreakId;
    const liveBreakTitle = payload.title;
    if (liveBreakId === undefined) {
        console.log("Missing liveStreamId.");
        throw new Error("Missing liveStreamId.");
    } else {
        //Fetch live break object
        let liveBreak = await getLiveBreak(liveBreakId, true);
        if (liveBreak !== undefined) {
            if (startDateTimestamp !== undefined) {
                let startDate = new Date(startDateTimestamp * 1000);
                liveBreak.set("startDate", startDate);
            } else {
                //There wasn't a timestamp sent in, check database for one and send in response.
                let startDate = liveBreak.get("startDate");
                startDateTimestamp = startDate.getTime() / 1000;
            }
            if (liveBreakTitle !== undefined) {
                liveBreak.set("title", liveBreakTitle);
            }
            try {
                await liveBreak.save();
                liveBreak.set("liveBreakId", liveBreak.id);
                if (startDateTimestamp !== undefined) {
                    liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
                }
                return getSuccessObject(liveBreak.toJSON());
            } catch (e) {
                throw new Error(e.message);
            }
        } else {
            throw new Error("Could not find LiveBreak.");
        }
    }
}

async function startLiveBreak(payload) {
    const liveBreakId = payload.liveBreakId;
    let nowDate = new Date();
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    liveBreak.set("isLive", true);
    liveBreak.set("startTime", nowDate);
    try {
        await liveBreak.save();
        return getSuccessObject({});
    } catch (e) {
        return getErrorObject(e.message);
    }
}

async function createChannel(userId) {
    const params = {
        "authorized": false,
        "latencyMode": "LOW",
        "name": userId ? userId.replace(/[^a-zA-Z+]/g, '') : '',
        "type": "STANDARD"
    };
    const command = new CreateChannelCommand(params)
    const client = new IvsClient({ region: "us-east-1" });
    try {
        const data = await client.send(command);

        const playbackUrl = data.channel.playbackUrl;
        const streamKey = data.streamKey.value;
        const ingestServer = "rtmps://" + data.channel.ingestEndpoint + ":443/app/";
        const arn = data.channel.arn;
        return {
            playbackUrl: playbackUrl,
            streamKey: streamKey,
            ingestServer: ingestServer,
            arn: arn
        }
    } catch (error) {
        // error handling.
        throw new Error(error);
    }
}

async function deleteChannel(arn) {
    const params = {
        "arn": arn
    };
    const command = new DeleteChannelCommand(params)
    const client = new IvsClient({ region: "us-east-1" });
    try {
        const data = await client.send(command);
        console.log(data);
    } catch (e) {
        console.log(e);
        throw new Error(e);
    }
}

async function deleteStreamKey(arn) {
    const params = {
        "arn": arn
    };
    const command = new DeleteStreamKeyCommand(params)
    const client = new IvsClient({ region: "us-east-1" });
    try {
        const data = await client.send(command);
        console.log(data);
    } catch (e) {
        console.log(e);
        throw new Error("Failed to delete stream key: " + e);
    }
}
testStop();
async function testStop() {
    await stopLiveStream("UMIDHT3be7");

}
async function stopLiveStream(liveBreakId) {
    let liveBreak = await getLiveBreak(liveBreakId, true);
    let arn = liveBreak.get("arn");
    const stopTime = new Date();
    const params = {
        "channelArn": arn
    };
    const command = new StopStreamCommand(params);
    const client = new IvsClient({ region: "us-east-1" });
    try {
        const data = await client.send(command);
        console.log(data);
    } catch (e) {
        console.log(e);
        if (e.name !== "ChannelNotBroadcasting") {
            throw new Error(e);
        }
    }
    //delete stream key from channel
    try {
        await deleteStreamKey(arn);
    } catch (e) {
        console.log(e);
        //throw new Error(e);
    }
    //delete the channel
    /*
    try {
        await deleteChannel(arn);
    } catch (e) {
        console.log(e);
        throw new Error(e);
    }
     */
    //turn off stream in database
    liveBreak.set("isLive", false);
    liveBreak.set("stopTime", stopTime);
    try {
        await liveBreak.save();
        return getSuccessObject({});
    } catch (e) {
        console.log(e);
        throw new Error(e.message);
    }
}

async function deleteLiveBreak(payload) {
    // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
    const liveBreakId = payload.liveBreakId;
    if (liveBreakId === undefined) {
        console.log("Missing liveStreamId.");
        throw new Error("Missing liveStreamId.");
    } else {
        //Fetch live break object
        let liveBreak = await getLiveBreak(liveBreakId, true);
        if (liveBreak !== undefined) {
            const isLive = liveBreak.get("isLive");
            const hasSoldItems = liveBreak.get("soldItems");
            if (!isLive && !hasSoldItems) {
                try {
                    await liveBreak.destroy();
                    return getSuccessObject({});
                } catch (e) {
                    console.log("Error deleting live break: " + e);
                    throw new Error("Error deleting sale item: " + e);
                }
            }
            return getErrorObject('Cannot delete as break is either live or has sold items');
        } else {
            throw new Error("LiveBreak does not exist.");
        }
    }
}

async function getLiveBreaks(pageSize, pageNumber) {
    let queryForLive = new Parse.Query('LiveBreak');
    queryForLive.equalTo("isLive", true);
    queryForLive.descending("startTime");

    let queryForScheduled = new Parse.Query('LiveBreak');
    queryForScheduled.equalTo("isLive", false);
    queryForScheduled.exists("startDate");
    queryForScheduled.doesNotExist("startTime");
    queryForScheduled.descending("startTime");
    //Example: page 1 == first 20 results

    const mainQuery = Parse.Query.or(queryForLive, queryForScheduled);
    mainQuery.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await mainQuery.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            const startDate = liveBreak.get("startDate");
            if (startDate !== undefined) {
                const startDateTimestamp = Math.floor(new Date(startDate).getTime() / 1000);

                liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
            }
            return liveBreak.toJSON();
        });
        return getSuccessObject(breaks);
    } catch (error) {
        throw new Error(error.message);
    }
}

async function getSavedUserBreak(payload) {
    let { success, user } = await getUser(payload);
    if (!success) return user;
    let query = new Parse.Query('LiveBreak');
    query.equalTo("isLive", false);
    query.equalTo("userId", user.id);
    query.doesNotExist("startTime"); //This stream has not gone live
    try {
        let queryResult = await query.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            let startDate = liveBreak.get("startDate");
            if (startDate !== undefined) {
                let dateTimeStamp = Math.floor(new Date(startDate).getTime() / 1000);
                liveBreak.set("startDate", Number(dateTimeStamp)); //startDate will pass back to the client unix timestamp in seconds
            }
            return liveBreak.toJSON();
        });
        return getSuccessObject(breaks);
    } catch (error) {
        console.log(error.message);
        throw new Error(error.message);
    }
}

async function getLiveBreak(liveBreakId, internalUsage) {
    let query = new Parse.Query('LiveBreak');
    query.equalTo("objectId", liveBreakId);
    try {
        let queryResult = await query.find( {useMasterKey: true});
        //If internalUsage is true, return the full fat object. If for the client return JSON.
        if (internalUsage === true) {
            let liveBreak = queryResult[0];
            if (liveBreak !== undefined) {
                return liveBreak;
            }
            return undefined;
        } else {
            let breaks = queryResult.map(function(liveBreak) {
                return liveBreak.toJSON();
            });
            return (breaks);
        }
    } catch (error) {
        throw new Error(error.message);
    }
}

async function getChatMessages(payload, pageSize, pageNumber) {
    let liveBreak = new LiveBreak();
    liveBreak.id = payload.liveBreakId;

    let query = new Parse.Query('ChatMessage');
    query.equalTo("liveBreak", liveBreak);
    query.descending("createdAt");
    query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await query.find( {useMasterKey: true});
        let messages = queryResult.map(function(chatMessage) {
            let date = chatMessage.get("date");
            let unixDate = Math.floor(new Date(date).getTime() / 1000);
            let liveBreakId = chatMessage.get("liveBreak").id;
            chatMessage.set("date", unixDate);
            chatMessage.set("liveBreakId", liveBreakId);
            return chatMessage.toJSON();
        });
        return getSuccessObject(messages);
    } catch (error) {
        return getErrorObject(error.message);
    }
}

async function sendChatMessage(payload) {
    const date = new Date();
    let liveBreak = new LiveBreak();
    const message = payload.chatMessage;
    liveBreak.id = payload.liveBreakId;
    const { success, user } = await getUser(payload);
    if (!success) return user;
    const userId = user.id;
    const userName = user.username;
    const profilePic = user.profilePicture;
    let chatMessage = new ChatMessage();
    chatMessage.set("userId", userId);
    chatMessage.set("userName", userName);
    chatMessage.set("chatMessage", message);
    chatMessage.set("liveBreak", liveBreak);
    chatMessage.set("date", date);
    if (profilePic !== undefined) {
        chatMessage.set("userImageUrl", profilePic);
    }
    try {
        await chatMessage.save();
        return getSuccessObject({});
    } catch (e) {
        return getErrorObject(e.message);
    }
}

async function reportStreamChatMessage() {

}

async function canUserStream() {
    //check if user has been banned
}

async function validToken(token) {
    return true;
}

const updateBreakInfo = async (payload) => {
    const { type = '', arn = '' } = payload;
    if (type === 'start' || type === 'end') {
        const query = new Parse.Query('LiveBreak');
        query.equalTo('arn', arn);
        const queryResult = await query.find({ useMasterKey: true });
        const liveBreak = queryResult && queryResult[0] ? queryResult[0].toJSON() : {};
        const { objectId = '' } = liveBreak;
        console.log('###################');
        console.log('objectId-------', objectId);
        console.log('###################');
        if (objectId) {
            const result = type === 'start' ? await startLiveBreak({ liveBreakId: objectId }) : await stopLiveStream(objectId);
            return result;
        } else {
            return getErrorObject('No Live Break Found');
        }
    } else {
        return getErrorObject('Invalid Type');
    }
}

const updateUserWebhook = async (payload) => {
    const { user = {} } = payload;
    const { id, profilePicture, username } = user;
    const query = new Parse.Query('LiveBreak');
    const chatQuery = new Parse.Query('ChatMessage');
    query.equalTo('userId', id);
    chatQuery.equalTo('userId', id);
    const queryResult = await query.find({ useMasterKey: true });
    const chatQueryResult = await chatQuery.find({ useMasterKey: true });
    const response = await queryResult.map(async liveBreak => {
        if (profilePicture || username) {
            if (profilePicture) liveBreak.set('sellerImageUrl', profilePicture);
            if (username) liveBreak.set('sellerId', username);
            await liveBreak.save();
            return true;
        }
        return false;
    });
    const chatResponse = await chatQueryResult.map(async chat => {
        if (profilePicture || username) {
            if (profilePicture) chat.set('userImageUrl', profilePicture);
            if (username) chat.set('userName', username);
            await chat.save();
            return true;
        }
        return false;
    });
    const result = await Promise.all(response);
    const chatResult = await Promise.all(chatResponse);
    return getSuccessObject(result);
}

async function getUser(payload) {
    const authToken = payload.headers.authToken;
    const appToken = payload.headers.appToken;

    const options = {
        url: DUE_DILLY_SERVER_URL + '/user/user-details',
        method: 'GET',
        headers: {
            'x-auth-token': authToken,
            'x-app-token': appToken,
            'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'
        }
    }
    try {
        let body = await request(options);
        const responseData = JSON.parse(body);
        const { success, data } = responseData;
        const { user } = data;
        return {
            success, user
        }
    } catch (e) {
        try {
            return {
                success: false,
                user: JSON.parse(e.error)
            }
        } catch (e) {
            return {
                success: false,
                user: getErrorObject(e.message)
            }
        }
    }
}
