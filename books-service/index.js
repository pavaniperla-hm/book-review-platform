const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// MongoDB connection string
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/bookreviews";

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose
  .connect(mongoURI)
  .then(() => console.log("📚 Books service connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Schema & Model
const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  year: Number,
});
const Book = mongoose.model("Book", BookSchema);

// Routes (root-level instead of /books)
app.get("/", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

app.post("/", async (req, res) => {
  const book = new Book(req.body);
  await book.save();
  res.json(book);
});

// Start server
const PORT = 4000;
app.listen(PORT, () => console.log(`📚 Books service running on port ${PORT}`));
