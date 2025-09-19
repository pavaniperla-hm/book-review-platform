const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/bookreviews";

app.use(cors());
app.use(bodyParser.json());

mongoose
  .connect(mongoURI)
  .then(() => console.log("⭐ Reviews service connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

const ReviewSchema = new mongoose.Schema({
  bookId: String,
  username: String,
  rating: Number,
  comment: String,
});
const Review = mongoose.model("Review", ReviewSchema);

// Routes (root-level instead of /reviews)
app.get("/:bookId", async (req, res) => {
  const reviews = await Review.find({ bookId: req.params.bookId });
  res.json(reviews);
});

app.post("/:bookId", async (req, res) => {
  const review = new Review({ bookId: req.params.bookId, ...req.body });
  await review.save();
  res.json(review);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`⭐ Reviews service running on port ${PORT}`));
