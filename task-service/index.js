const express = require("express");
const mongoose = require("mongoose");
const amqplib = require("amqplib");
const app = express();
const port = 3002;



mongoose
  .connect("mongodb://mongo:27017/microservicesTasks", {
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 10s
    socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  })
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

app.use(express.json());

let channel, connection;
const QUEUE_NAME = "task_created";

const connectionToRabbitMQwithRetry = async (retry = 5, delay = 1000) => {
  while (retry) {
    try {
       connection = await amqplib.connect("amqp://rabbitmqSelf");
       channel = await connection.createChannel();
      await channel.assertQueue(QUEUE_NAME);
      console.log("Connected to RabbitMQ");
      return { connection, channel };
    } catch (error) {
      console.error("Failed to connect to RabbitMQ:", error);
      retry--;
      if (retry === 0) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

app.get("/tasks", async (req, res) => {
  const result = await taskModel.find();
  res.status(200).json(result);
});

app.post("/create-tasks", async (req, res) => {
  const { taskName, description, userId, completed } = req.body;
  const task = new taskModel({ taskName, description, userId, completed });
  await task.save();
  const message = {
    taskName,
    description,
    userId,
    completed,
  };
  if(!channel){
    console.error("Channel not found");
    return res.status(500).json({ error: "Channel not found" });
  }
  channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(message)));
  console.log("Message sent to RabbitMQ", message);
  res.status(201).json(task);
});

app.listen(port, async() => {
  console.log(`Server is running on port ${port}`);
  const {connection:connectionToRabbitMQ, channel:channelToRabbitMQ} = await connectionToRabbitMQwithRetry();
  console.log("Connected to RabbitMQ", { connectionToRabbitMQ, channelToRabbitMQ });
});