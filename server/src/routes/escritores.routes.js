const express = require("express");
const controller = require("../controllers/escritores.controller");
const validarId = require("../middlewares/validarId");
const validarEscritor = require("../middlewares/validarEscritor");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarId(), controller.buscar);
router.post("/", validarEscritor, controller.criar);
router.put("/:id", [validarId(), validarEscritor], controller.atualizar);
router.delete("/:id", validarId(), controller.excluir);

module.exports = router;
