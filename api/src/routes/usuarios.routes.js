const express = require("express");
const usuarioController = require("../controllers/usuarios.controller");

const router = express.Router();

router.post("/", usuarioController.criar);

module.exports = router;