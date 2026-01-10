const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = process.env.PORT || 3002;

// Use environment variable for MongoDB connection, fallback to localhost for local development
const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/microservicesTasks";

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

const taskSchema = new mongoose.Schema({
  taskName: String,
  description: String,
  userId: String,
  completed: Boolean,
});

const taskModel = mongoose.model("tasks", taskSchema);

app.use(express.json())

app.get("/tasks", async (req, res)=>{
   const result= await taskModel.find()
   res.status(200).json(result);
})

app.post("/create-tasks", async(req, res) => {
    const {taskName,description,userId,completed}=req.body;
    const task=new taskModel({taskName,description,userId,completed});
    await task.save();
    res.status(201).json(task);
});
