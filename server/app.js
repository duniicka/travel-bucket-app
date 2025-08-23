// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const path = require("path");
// Models
require("./src/models/userModel.js");
require("./src/models/journalEntryModel.js");
require("./src/models/listModel.js");
require("./src/models/destinationModel.js");

// Middleware
const errorHandler = require("./src/middleware/errorHandler.js");

// Routes
const userRouter = require("./src/routes/userRoute.js");
const listRouter = require("./src/routes/listRoute.js");
const destinationRouter = require("./src/routes/destinationRoute.js");
const googleRouter = require("./src/routes/googleRoute.js");

// Passport config
require("./src/config/passport");

const app = express();
const PORT = process.env.APP_PORT || 5050;

// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());
app.use(limiter);
app.use(helmet());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/auth", userRouter);
app.use("/auth", googleRouter);
app.use("/lists", listRouter);
app.use("/destinations", destinationRouter);

// Serve frontend
app.get("/", (_, res) => {
  res.sendFile(path.join(__dirname, "src/views/index.html"));
});

app.use("/uploads", express.static("uploads"));

// Error handler
app.use(errorHandler);

// MongoDB connection and server start
mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  })
  .catch(err => console.error("❌ MongoDB connection error:", err));

module.exports = app;
