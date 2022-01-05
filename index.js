const Parse = require('parse/node').Parse;
let app = require('express')();
const AWS = require('aws-sdk');
const { IvsClient, BatchGetChannelCommand, CreateChannelCommand, ListChannelsCommand, StopStreamCommand, DeleteChannelCommand, GetChannelCommand, DeleteStreamKeyCommand } = require("@aws-sdk/client-ivs");

const key = "AKIA2UG7D5EPOIK3KBBH";
const secret = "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";

const http = require('http');
const qs = require('querystring');
const fs = require('fs');
const bodyParser = require('body-parser');
const request = require('request-promise-native');


//Classes
const Auction = Parse.Object.extend("Auction");
const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");

const PARSE_MASTER_KEY = "bfZtXxGqE6S2lsn6EGYRoFXI";
const PARSE_APP_ID = "OdXpLV1BM0DHZhcGgNfISEy1";
const PARSE_SERVER_URL = "https://breaking.duedilly.co/app";
const IVS_ENDPOINT = "https://ivs.us-east-1.amazonaws.com";

Parse.initialize(PARSE_APP_ID, '', PARSE_MASTER_KEY);
Parse.serverURL = PARSE_SERVER_URL;
Parse.useMasterKey = true;

http.createServer(app).listen(1201);
function sendResponse(data, res){
    let response = {
        data: data
    }
    res.json(response);
}

app.post('/api', async function(req, res) {
    const headers = req.headers;
    //get auth token from header then check if its valid
    //const token = from header
    // if (await validToken()) {
    //
    // }
    const userId = req.body.userId;
    const action = req.body.action;
    const liveBreakId = req.body.liveBreakId;

    switch (action) {
        case "create_live_break":
            const createResponse = await createLiveBreak(userId);
            sendResponse(createResponse, res);
            break;
        case "start_live_break":
            if (liveBreakId !== undefined) {
                const startResponse = await startLiveBreak(liveBreakId);
                sendResponse(startResponse);
            }
            break;
        case "stop_live_break":
            if (liveBreakId !== undefined) {
                const startResponse = await startLiveBreak(liveBreakId);
                sendResponse(startResponse);
            }
            break;
        case "get_live_breaks":
            break;
        default:
            break;
    }

    if (userId === undefined) {
        //sendResponse({status: "error", message: "Invalid authentication."}, res);
    }
});

app.get('/', async function (req, res) {
    const headers = req.headers;
    console.log(headers);
});

//testCreate();
//testCreateChannel();
testDeleteChannel();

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
async function createLiveBreak(userId, startDate) {
    //Creating a live break also creates a channel
    try {
        let channel = await createChannel(userId);
        let liveBreak = new LiveBreak();
        liveBreak.set("userId", userId);
        liveBreak.set("playbackUrl", channel.playbackUrl);
        liveBreak.set("streamKey", channel.streamKey);
        liveBreak.set("ingestServer", channel.ingestServer);
        liveBreak.set("arn", channel.arn);
        liveBreak.set("isLive", false);
        if (startDate !== undefined) {
            liveBreak.set("startDate", startDate);
        }
        try {
            await liveBreak.save();
            return {
                ingestServer: channel.ingestServer,
                streamKey: channel.streamKey
            };
        } catch (e) {
            return e;
        }
    } catch (e) {
        console.log("Error creating channel: " + e);
        return e;
    }
}

async function startLiveBreak(liveBreakId) {
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    liveBreak.set("isLive", true);
    try {
        await liveBreak.save();
        return {
            message: "success"
        }
    } catch (e) {
        return {
            message: "failed: " + e
        }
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
        "authorized": true,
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
        return error;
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
    }
}

async function deleteStreamKey(arn) {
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
    }
}

async function stopLiveStream() {
    //delete stream key from channel

    //delete the channel

    //turn off stream

}

async function getLiveBreaks() {

}

async function canUserStream() {
    //check if user has been banned
}

async function validToken(token) {
    return true;
}