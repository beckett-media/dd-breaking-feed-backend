const { IvsClient, DeleteChannelCommand } = require("@aws-sdk/client-ivs");
const ApiError = require("../util/ApiError");

async function deleteChannel(arn) {
  const params = {
    arn: arn,
  };
  const command = new DeleteChannelCommand(params);
  const client = new IvsClient({ region: "us-east-1" });
  try {
    const data = await client.send(command);
    console.log(data);
  } catch (e) {
    console.log(e);
    throw new ApiError(400, "Failed to delete channel: " + e);
  }
}

module.exports = deleteChannel;
