const express = require("express");
const escritoresRoutes = require("./escritores.routes");
const leitoresRoutes = require("./leitores.routes");
const postsRoutes = require("./posts.routes");

const router = express.Router();

router.use("/escritores", escritoresRoutes);
router.use("/leitores", leitoresRoutes);
router.use("/posts", postsRoutes);

module.exports = router;
