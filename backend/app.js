const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const fileUpload = require("express-fileupload");

require("dotenv").config();

const errorMiddleware = require("./middleware/error");
const { SITES } = require("./utils/site");
const { MOST } = require("./utils/pictures");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", true); // Vercel and Render pass on who is asking, and that it came over https

// First of all, so that every answer has it, errors too
app.use(
  cors({
    origin: SITES,
    credentials: true,
  })
);
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
  next();
});
app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload({ limits: { fieldSize: MOST } })); // without this, a picture over 1 MB was cut off

// Routes
app.use("/api/v1", require("./routes/productRoute"));
app.use("/api/v1", require("./routes/collectionRoute"));
app.use("/api/v1", require("./routes/userRoute"));
app.use("/api/v1", require("./routes/orderRoute"));
app.use("/api/v1", require("./routes/paymentRoute"));

app.use("/api", (req, res) => res.status(404).json({ success: false, message: "There's nothing at this address" }));

app.use(errorMiddleware);

module.exports = app;
