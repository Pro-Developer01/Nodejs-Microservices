const amqplib = require("amqplib");
const QUEUE_NAME = "task_created";


const startServer = async () => {
  try {
    connection = await amqplib.connect("amqp://rabbitmqSelf");
    channel = await connection.createChannel();
    await channel.assertQueue("task-queue");
   channel.consume(QUEUE_NAME, (msg)=>{
    const task=JSON.parse(msg.content.toString());
    console.log("Task received from RabbitMQ:", task);
    channel.ack(msg);
   })
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
  }
};

startServer();