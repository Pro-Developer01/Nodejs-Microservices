const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = process.env.PORT || 3001;

const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/microservicesUsers";

// Log the MongoDB URI being used (for debugging, sanitized)
const sanitizedUri = mongoUri.replace(/\/\/[^:]+:[^@]+@/, "//***:***@");
console.log(`Attempting to connect to MongoDB: ${sanitizedUri}`);
// Connect to MongoDB and start server
mongoose
  .connect("mongodb://mongo:27017/microservicesUsers", {
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 10s
    socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  })
  .then(() => {
    console.log("Connected to MongoDB successfully");
    // Start server only after MongoDB connection is established
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1); // Exit process if MongoDB connection fails
  });
// Define schemas and models before connection
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
});

const userModel = mongoose.model("users", userSchema);

app.use(express.json());

app.get("/users", async (req, res) => {
  try {
    const result = await userModel.find();
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/create-users", async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = new userModel({ name, email });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

