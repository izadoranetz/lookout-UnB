
const express = require('express');

function criarRouterAdmin(_servico) {
  return express.Router();
}

module.exports = { criarRouterAdmin };
