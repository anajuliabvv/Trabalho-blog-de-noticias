const express = require("express");
const controller = require("../controllers/leitores.controller");
const validarId = require("../middlewares/validarId");
const validarLeitor = require("../middlewares/validarLeitor");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarId(), controller.buscar);
router.post("/", validarLeitor, controller.criar);

module.exports = router;
