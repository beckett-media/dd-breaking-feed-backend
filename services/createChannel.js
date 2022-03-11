const { IvsClient, CreateChannelCommand } = require("@aws-sdk/client-ivs");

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

module.exports = createChannel;
