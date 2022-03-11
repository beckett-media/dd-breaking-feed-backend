const { IvsClient, DeleteStreamKeyCommand } = require("@aws-sdk/client-ivs");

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

module.exports = deleteStreamKey;
