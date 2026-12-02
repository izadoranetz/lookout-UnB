const usuarioService = require("../services/usuarios.service");
async function criar(request,response,next) {
  try { response.status(201).json(await usuarioService.criar(request.body)); }
  catch(error) { next(error); }
}
module.exports = { criar };
