const { PORT } = require("./config/env");
const pool = require("./db/pool");
const app = require("./app");

async function start() {
    await pool.query("SELECT 1");

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`API démarrée sur le port ${PORT}`);
    });
}

start().catch((err) => {
    console.error("Impossible de démarrer le serveur :", err);
    process.exit(1);
});
