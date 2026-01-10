const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 3001;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

mongoose
  .connect("mongodb://localhost:27017/microservicesUsers")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
});

const userModel = mongoose.model("users", userSchema);

app.use(express.json())

app.get("/users", async (req, res)=>{
   const result= await userModel.find()
   res.status(200).json(result);
})

app.post("/create-users", async(req, res) => {
    const {name,email}=req.body;
    const user=new userModel({name,email});
    await user.save();
    res.status(201).json(user);
});
