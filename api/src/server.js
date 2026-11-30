
require("dotenv").config();

const app = require("./app");

const port = Number(process.env.PORT) || 3000;

if (require.main === module) {
  app.listen(port, "0.0.0.0", () => {
    console.log(`API rodando na porta ${port}`);
  });
}

module.exports = app;
