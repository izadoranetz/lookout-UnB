
const express = require('express');

function criarRouterConfiguracoes(_servico) {
  return express.Router();
}

module.exports = { criarRouterConfiguracoes };
