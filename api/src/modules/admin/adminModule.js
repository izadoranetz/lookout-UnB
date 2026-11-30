
const express = require("express");

function criarModuloAdmin(_dependencias) {
  return {
    router: express.Router(),
  };
}

module.exports = {
  criarModuloAdmin,
};
