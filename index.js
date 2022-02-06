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
const stripe = require('stripe')(STRIPE_TEST_KEY);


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

http.createServer(app).listen(1201);
function sendResponse(data, res){
    let response = {
        data: data
    }
    res.json(response);
}

app.post('/api', async function(req, res) {
    const appToken = req.headers['x-app-token'];
    const authToken = req.headers['x-auth-token'];
    let clientPayload = req.body;
    clientPayload["headers"] = {appToken: appToken, authToken: authToken};
    //console.log(JSON.stringify(clientPayload));
    const userId = req.body.userId;
    const action = req.body.action;
    const liveBreakId = req.body.liveBreakId;
    const page = req.body.queryPage;
    const chatMessage = req.body.chatMessage;
    // if (userId === undefined) {
    //     sendResponse({status: "error", message: "Invalid authentication."}, res);
    // }
    switch (action) {
        case "create_live_break":
            const createResponse = await createLiveBreak(clientPayload);
            sendResponse(createResponse, res);
            break;
        case "update_live_break":
            const updateBreakResponse = await updateLiveBreak(clientPayload);
            sendResponse(updateBreakResponse, res);
            break;
        case "start_live_break":
            if (liveBreakId !== undefined) {
                const startResponse = await startLiveBreak(clientPayload);
                sendResponse(startResponse, res);
            } else {
                const error = {
                    message: "Invalid liveBreakId provided."
                }
                sendResponse(error, res);
            }
            break;
        case "stop_live_break":
            if (liveBreakId !== undefined) {
                const stopResponse = await stopLiveStream(liveBreakId);
                sendResponse(stopResponse);
            } else {
                const error = {
                    message: "Invalid liveBreakId provided."
                }
                sendResponse(error, res);
            }
            break;
        case "delete_live_break":
            if (liveBreakId !== undefined) {
                const deleteBreakResponse = await deleteLiveBreak(clientPayload);
                sendResponse(deleteBreakResponse);
            } else {
                const error = {
                    message: "Invalid liveBreakId provided."
                }
                sendResponse(error, res);
            }
            break;
        case "get_live_breaks":
            const liveBreaksResponse = await getLiveBreaks(page);
            sendResponse(liveBreaksResponse, res);
            break;
        case "get_saved_user_break":
            const savedUserBreakResponse = await getSavedUserBreak(clientPayload);
            sendResponse(savedUserBreakResponse, res);
            break;
        case "send_chat_message":
            if (liveBreakId !== undefined && userId !== undefined && chatMessage !== undefined) {
                let payload = {
                    liveBreakId: liveBreakId,
                    userId: userId,
                    chatMessage: chatMessage,
                    userName: req.body.userName,
                    headers: req.headers
                };
                const sendChatResponse = await sendChatMessage(payload);
                sendResponse(sendChatResponse, res);
            } else {
                const error = {
                    message: "Invalid parameters provided."
                }
                sendResponse(error, res);
            }
            break;
        case "get_chat_messages":
            if (liveBreakId !== undefined && userId !== undefined) {
                let payload = {
                    liveBreakId: liveBreakId,
                    userId: userId
                };
                const chatMessagesResponse = await getChatMessages(payload);
                sendResponse(chatMessagesResponse, res);
            } else {
                const error = {
                    message: "Invalid parameters provided."
                }
                sendResponse(error, res);
            }
            break;
        case "create_sale_item":
            try {
                const response = await createSaleItem(clientPayload);
                sendResponse(response, res);
            } catch (e) {
                const error = {
                    message: e
                }
                sendResponse(error, res);
            }
            break;
        case "get_break_sale_items":
            if (liveBreakId !== undefined && userId !== undefined) {
                let payload = {
                    liveBreakId: liveBreakId,
                    userId: userId
                };
                const saleItemsResponse = await getBreakSaleItems(payload);
                sendResponse(saleItemsResponse, res);
            } else {
                const error = {
                    message: "Invalid parameters provided."
                }
                sendResponse(error, res);
            }
            break;
        case "update_sale_item":
            try {
                const response = await updateSaleItem(clientPayload);
                sendResponse(response, res);
            } catch (e) {
                const error = {
                    message: e
                }
                sendResponse(error, res);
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
                sendResponse(error, res);
            }
            break;
        case "purchase_sale_item":
            try {
                const purchaseResponse = await purchaseSaleItem(clientPayload);
                console.log(JSON.stringify(purchaseResponse));
                sendResponse(purchaseResponse, res);
            }
            catch (e) {
                const error = {
                    message: e
                }
                sendResponse(error, res);
            }
            break;
        default:
            break;
    }
});

//purchaseSaleItem({user:{username:"dextertalbert"}, objectId:"cxVsHsfOC8" });

async function purchaseSaleItem(payload) {
    const user = await getUser(payload);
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
    const paymentResponse = await processPayment(user, saleItem);
    return paymentResponse;

    //Send receipt to buyer

    //Send notice to seller

}

async function testPayment() {

}

function testCard() {
    return {
        cc_number: 4242424242424242,
        exp_month: 5,
        exp_year: 2026,
        card_zip: "77316",
        cvv: "111",
        cardholder_name: "Dexter Talbert"
    }
}

//processPayment();

async function processPayment(user, saleItem) {
    // const price = saleItem.get("price");
    // const formattedPrice = ((price) / 100).toFixed(2);
    // const chargeDescription = saleItem.get("itemName") + " $" + formattedPrice;
    // let now = new Date();
    // saleItem.set("buyerId", user.username);
    // saleItem.set("soldDate", now);
    // await saleItem.save();
    // return {status:"success"}

    //payment info
    // let cc_number = parseInt(credentials.cc_number);
    // let exp_month = parseInt(credentials.exp_month);
    // let exp_year = parseInt(credentials.exp_year);
    // let cardCVC = credentials.cvc;
    // let cardZip = credentials.zip;
    // let cardHoldersName = credentials.cc_name;
    //
    let price = 100;
    try {
        const charge = await stripe.charges.create({
            amount: parseInt(price), // amount in cents
            currency: "USD",
            source: {
                object: "card",
                number: testCard().cc_number,
                exp_month: testCard().exp_month,
                exp_year: testCard().exp_year,
                address_zip: testCard().card_zip,
                cvc: testCard().cvc,
                name: testCard().cardholder_name
            },
            /*
            source: {
                object:"card",
                number:cc_number,
                name: cardHoldersName
            },
            */
            description: "test"
        });
        let responseData = {
            status: 'success'
        };
    } catch (err) {
        let responseData = {
            status: 'error',
            message: err.message
        };
    }
}

async function createSaleItem(payload) {
    let user = await getUser(payload);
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
            return {
                status: "success"
            };
        } catch (e) {
            console.log("Error creating sale item: " + e);
            throw new Error("Error creating sale item: " + e);
        }
    } else {
        throw new Error("Invalid payload.");
    }
}

async function updateSaleItem(payload) {
    const user = await getUser(payload);
    if (user === undefined) {
        throw new Error("Failed to authenticate user.");
    }
    const objectId = payload.objectId;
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
        return {
            status: "success"
        };
    } catch (e) {
        console.log("Error creating sale item: " + e);
        throw new Error("Error creating sale item: " + e);
    }
}

async function deleteSaleItem(payload) {
    const user = await getUser(payload);
    if (user === undefined) {
        throw new Error("Failed to authenticate user.");
    }
    const objectId = payload.objectId;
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
        return {
            status: "success"
        };
    } catch (e) {
        console.log("Error deleting sale item: " + e);
        throw new Error("Error deleting sale item: " + e);
    }
}

async function getBreakSaleItems(payload) {
    const liveBreakId = payload.liveBreakId;
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    let query = new Parse.Query('SaleItem');
    query.equalTo("liveBreak", liveBreak);
    query.descending("listedDate");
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
        return (saleItems);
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
    console.log(headers);
});

//testCreate();
//testCreateChannel();
//testDeleteChannel();
//testChatMessage();
//testGetChatMessages();
async function testCreate() {
    let responseData = await createLiveBreak("dexter");
    console.log(responseData);
    // let result = await createLiveBreak("dexter", new Date());
    // if (result.message !== undefined) {
    //     console.log("There was an error: " + result.message);
    // } else {
    //     console.log("Returned object");
    // }
    //console.log(result);
}

async function testDeleteChannel() {
    await deleteChannel("arn:aws:ivs:us-east-1:730612361502:channel/u4lcn37IvRK5");
}
async function createLiveBreak(payload) {
    //Creating a live break also creates a channel
    console.log("Live break paylaod " + JSON.stringify(payload));
    //let user = await getUser(payload);
    let startDateTimestamp = payload.startDate;
    let title = payload.title;
    try {
        let userObject = await getUser(payload);
        console.log('USER: ' + JSON.stringify(userObject));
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
            let returnArray = [];
            returnArray.push(liveBreak.toJSON());
            return returnArray;
        } catch (e) {
            console.log("Error creating channel: " + e);
            throw new Error("Error creating live stream: " + e);
        }
    } catch (e) {
        console.log("Error creating channel: " + e);
        throw new Error("Error creating channel: " + e);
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
                let returnArray = [];
                returnArray.push(liveBreak.toJSON());
                return returnArray;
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
        return {
            message: "success"
        }
    } catch (e) {
        throw new Error(e.message);
    }
}

async function testCreateChannel() {
    let result = await createChannel("dexter");
    if (result.message !== undefined) {
        console.log("There was an error: " + result.message);
    } else {
        console.log("Returned object");
    }
}

async function createChannel(userId) {
    const params = {
        "authorized": false,
        "latencyMode": "LOW",
        "name": userId,
        "type": "STANDARD"
    };
    const command = new CreateChannelCommand(params)
    const client = new IvsClient({ region: "us-east-1" });
    try {
        const data = await client.send(command);
        console.log(data);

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
        console.log(error);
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
        //throw new Error(e);
    }
    //delete the channel
    try {
        await deleteChannel(arn);
    } catch (e) {
        throw new Error(e);
    }
    //turn off stream in database
    liveBreak.set("isLive", false);
    liveBreak.set("stopTime", stopTime);
    try {
        await liveBreak.save();
        return {
            message: "success"
        }
    } catch (e) {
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
                    return {
                        status: "success"
                    };
                } catch (e) {
                    console.log("Error deleting live break: " + e);
                    throw new Error("Error deleting sale item: " + e);
                }
            }
        } else {
            throw new Error("LiveBreak does not exist.");
        }
    }
}

async function getLiveBreaks(page) {
    const pageLength = 20;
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
    mainQuery._limit = pageLength;
    if (page !== undefined) {
        if (page > 1) {
            const skipCount = (page - 1) * pageLength;
            mainQuery.skip(skipCount);
        }
    }
    try {
        let queryResult = await mainQuery.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            const startDate = liveBreak.get("startDate");
            if (startDate !== undefined) {
                const startDateTimestamp = startDate.getTime() / 1000;
                liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
            }
            return liveBreak.toJSON();
        });
        return (breaks);
    } catch (error) {
        throw new Error(error.message);
    }
}

async function getSavedUserBreak(payload) {
    console.log(JSON.stringify(payload));
    let user = await getUser(payload);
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
        console.log(JSON.stringify(breaks));
        return (breaks);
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


async function testGetChatMessages() {
    let payload = {
        page: 1,
        liveBreakId: "v909XNKIOc"
    };
    let response = getChatMessages(payload);
}

async function getChatMessages(payload) {
    let liveBreak = new LiveBreak();
    const userId = payload.userId;
    const page = payload.page;
    liveBreak.id = payload.liveBreakId;

    const pageLength = 20;
    let query = new Parse.Query('ChatMessage');
    query.equalTo("liveBreak", liveBreak);
    query._limit = pageLength;
    query.descending("createdAt");
    //Example: page 1 == first 20 results
    if (page !== undefined) {
        if (page > 1) {
            const skipCount = (page - 1) * pageLength;
            query.skip(skipCount);
        }
    }
    try {
        let queryResult = await query.find( {useMasterKey: true});
        let messages = queryResult.map(function(chatMessage) {
            let date = chatMessage.get("date");
            let unixDate = parseInt(date.getTime() / 1000);
            let liveBreakId = chatMessage.get("liveBreak").id;
            chatMessage.set("date", unixDate);
            chatMessage.set("liveBreakId", liveBreakId);
            return chatMessage.toJSON();
        });
        return (messages);
    } catch (error) {
        throw new Error(error.message);
    }
}

async function sendChatMessage(payload) {
    const date = new Date();
    let liveBreak = new LiveBreak();
    const userId = payload.userId;
    const userName = payload.userName;
    const message = payload.chatMessage;
    liveBreak.id = payload.liveBreakId;
    const user = getUser(payload);

    let chatMessage = new ChatMessage();
    chatMessage.set("userId", userId);
    chatMessage.set("userName", userName);
    chatMessage.set("chatMessage", message);
    chatMessage.set("liveBreak", liveBreak);
    chatMessage.set("date", date);
    try {
        await chatMessage.save();
        return {
            status: "success"
        };
    } catch (e) {
        console.log("Error sending chat message: " + e);
        throw new Error("Error sending chat message: " + e);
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

async function getUser(payload) {
    //console.log("Get user payload: " + payload);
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
        return responseData.data.user;
    } catch (e) {
        console.log(e);
        return undefined;
    }
}