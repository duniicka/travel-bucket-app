const { PORT, DB_URL } = require("./config")
const mongoose = require("mongoose")

const connectToDB = (app) => {
    mongoose.connect(DB_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        ssl: false, 
        tls: false  
    }).then(() => {
        console.log("Mongo DB connected")
        app.listen(PORT, () => {
            console.log(`server running on ${PORT}`)
        })
    }).catch((err) =>
        console.warn("DB connection failed", err.message))
}

module.exports = connectToDB