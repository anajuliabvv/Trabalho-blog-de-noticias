const express = require("express");
const controller = require("../controllers/posts.controller");
const validarId = require("../middlewares/validarId");
const { validarCriacaoPost, validarEdicaoPost, validarLeitura } = require("../middlewares/validarPost");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarId(), controller.buscar);
router.post("/", validarCriacaoPost, controller.criar);
router.put("/:id", [validarId(), validarEdicaoPost], controller.atualizar);
router.delete("/:id", validarId(), controller.excluir);

router.post("/:id/leituras", [validarId(), validarLeitura], controller.registrarLeitura);
router.get("/:id/leituras", validarId(), controller.listarLeituras);

module.exports = router;
