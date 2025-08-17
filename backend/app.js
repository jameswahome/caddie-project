//@ts-check
import express from "express";
import bodyParser from "body-parser";
import dotEnv from "dotenv";
import mongoose from "mongoose";
import routes from "./fetchApi/routes/index.js";
import cors from "cors";

dotEnv.config();

const app = express();
const port = "4000";
app.use(bodyParser.json());

var allowlist = [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:5174",
];
var corsOptionsDelegate = function (req, callback) {
  var corsOptions;

  if (allowlist.indexOf(req.header("Origin")) !== -1) {
    corsOptions = {
      origin: true,
      credentials: true,
      methods: "POST, GET ,PUT, OPTIONS, DELETE",
    }; // reflect (enable) the requested origin in the CORS response
  } else {
    corsOptions = { origin: false }; // disable CORS for this request
  }

  callback(null, corsOptions); // callback expects two parameters: error and options
};
app.use(cors(corsOptionsDelegate));

if (!process.env.MONGO_URL) {
  throw new Error("Please provide a MONGO_URL in the .env file");
}
mongoose.connect(process.env.MONGO_URL);

mongoose.connection.on("error", (error) => {
  console.log(error);
});

mongoose.connection.on("connected", () => {
  console.log("Connected to MongoDB");
});
// graciously close the connection
mongoose.connection.on("disconnected", () => {
  console.log("Disconnected from MongoDB");
  process.exit(0);
});

app.use(routes);

app.listen(port, () => {
  console.log(`Application running on port ${port}`);
});
