const { version } = require("../package.json");

const swaggerDef = {
  openapi: "3.0.0",
  info: {
    title: "Breaking Feed Server",
    version,
  },
  servers: [
    {
      url: `http://localhost:${process.env.PORT}/api`,
    },
    {
      url: `https://breaking-staging.duedilly.co/api`,
    },
  ],
};

module.exports = swaggerDef;
