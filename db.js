const mongoose = require('mongoose')
require('dotenv').config();

//Define mongoDB connection URL
//const mongoURL = "mongodb+srv://vaibhav:VAIBHAV@cluster0.sgjknv0.mongodb.net/"
const mongoURL = "mongodb://127.0.0.1:27017/voting"

// const mongoURL = process.env.DB_URL;

//Set up mongoDB connection
mongoose.connect(mongoURL, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("✅ MongoDB connected successfully"))
.catch(err => console.error("MongoDB connection error:", err));

//get the default the connection
const db = mongoose.connection;

//Adding event listeners

db.on('connected', ()=>{
    console.log('connected to mongoDB server');
})

db.on('error', (err)=>{
    console.log('MongoDB connection error:', err);
})

db.on('disconnected', ()=>{
    console.log('disconnected to mongoDB server');
})

//Export the database connection
module.exports = db;
