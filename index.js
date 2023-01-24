const path = require("path");
const dotenv = require("dotenv");
const logger = require("./config/logger");
const morgan = require("./config/morgan");
const passport = require("passport");

require("express-async-errors");

console.log(path.join(__dirname, `/.env.${process.env.NODE_ENV}`));
dotenv.config({ path: path.join(__dirname, `/.env.${process.env.NODE_ENV}`) });

const PARSE_MASTER_KEY = process.env.PARSE_MASTER_KEY;
const PARSE_APP_ID = process.env.PARSE_APP_ID;
const PARSE_SERVER_URL = process.env.PARSE_SERVER_URL;
const IVS_ENDPOINT = process.env.IVS_ENDPOINT;

const Parse = require("parse/node").Parse;
const app = require("express")();
const {
  facebookTokenStrategy,
  googleTokenStrategy,
  twitterTokenStrategy,
} = require("./config/passport");
const routes = require("./routes");

const http = require("http");
const bodyParser = require("body-parser");
const errorHandler = require("./middlewares/errorHandler");
const validateReq = require("./validations/validateReq");
const { getErrorObject } = require("./util/utils");
const updateUserWebhook = require("./services/updateUserWebhook");
const { updateBreakInfo } = require("./services/liveBreak.service");
const checkPayment = require("./services/checkPayment");

//Classes
const LiveBreak = Parse.Object.extend("LiveBreak");

Parse.initialize(PARSE_APP_ID, "", PARSE_MASTER_KEY);
Parse.serverURL = PARSE_SERVER_URL;
Parse.useMasterKey = true;

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
// app.use(makeResponse);
app.use(morgan.successHandler);
app.use(morgan.errorHandler);

// jwt authentication
app.use(passport.initialize());
passport.use("google-token", googleTokenStrategy);
passport.use("facebook-token", facebookTokenStrategy);
passport.use("twitter-token", twitterTokenStrategy);

const server = http.createServer(app).listen(process.env.PORT || 1201, () => {
  console.log("Server is live on port: " + process.env.PORT);
});

const unexpectedErrorHandler = (error) => {
  logger.error(error);
};

process.on("uncaughtException", unexpectedErrorHandler);
process.on("unhandledRejection", unexpectedErrorHandler);

function sendResponse(data, res) {
  res.json(data);
}

app.use("/api", routes);

app.post("/api", async function (req, res, next) {
  try {
    const appToken = req.headers["x-app-token"];
    const authToken = req.headers["x-auth-token"];
    let clientPayload = req.body;
    validateReq(req, res, next);
    clientPayload["headers"] = { appToken, authToken };
    const action = req.body.action;
    switch (action) {
      case "update_user_webhook":
        const response = await updateUserWebhook(clientPayload, Parse);
        sendResponse(response, res);
        break;
      case "aws_webhook":
        const updateBreak = await updateBreakInfo(
          clientPayload,
          Parse,
          LiveBreak
        );
        sendResponse(updateBreak, res);
      case "payment":
        const paymentRes = await checkPayment(clientPayload, Parse);
        sendResponse(paymentRes, res);

      default:
        sendResponse(getErrorObject("No Action Passed"), res);
        break;
    }
  } catch (e) {
    console.log(e.message);
    next(e);
  }
});

app.use(errorHandler);

app.get("/", async function (req, res) {
  const headers = req.headers;
});

// send back a 404 error for any unknown api request
app.use((req, res, next) => {
  next(sendResponse(getErrorObject("End Point Not Found"), res));
});

require("./server")(server);
