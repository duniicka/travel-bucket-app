require("dotenv").config()

module.exports = {
    PORT: process.env.APP_PORT || 5000,
    DB_URL: process.env.DB_URL,
    DB_USERNAME: process.env.DB_USERNAME,
    DB_PASSWORD: process.env.DB_PASSWORD,
    JWT_ACCESS_SECRET_KEY: process.env.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET_KEY: process.env.JWT_REFRESH_SECRET,
    GMAIL_USER: process.env.GMAIL_USERNAME,
    GMAIL_PASS: process.env.GMAIL_PASSWORD,
    SERVER_URL: process.env.SERVER_BASE_URL || "http://localhost:5000",
    CLIENT_URL: process.env.CLIENT_BASE_URL || "http://localhost:5173",
    GOOGLE_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_OAUTH_CLIENT_SECRET
}