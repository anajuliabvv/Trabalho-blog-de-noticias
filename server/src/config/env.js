require("dotenv").config({ quiet: true });

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017",
  dbName: process.env.MONGO_DB || "blog_noticias",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origem) => origem.trim()),
};
