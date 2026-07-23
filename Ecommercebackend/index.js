const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const path = require('path'); // Path module yahan hai
const App = express()

const userRoutes = require('./route/route')
const port = 8500

App.use(express.json())
App.use(cors())

// 👉 YAHAN PAR LINE ADD KI HAI TAHO IMAGES SHOW HON 👈
App.use('/uploads', express.static(path.join(__dirname, 'uploads')));


App.use("/User", userRoutes)

const mongodb = async()=>{
    try{
        mongoose.connect('mongodb://localhost:27017/Ecommerce')
        console.log('Db connected')
    }catch(err){
        console.log('error====',err)
    }
}
mongodb()

App.listen(8500,()=>{
    console.log(`App is working at port ${port}`)
})