const { PORT, HOST } = require("./config/env");
const pool = require("./db/pool");
const app = require("./app");

async function start() {
    await pool.query("SELECT 1");

    app.listen(PORT, HOST, () => {
        console.log(`API démarrée sur le port ${PORT}`);
    });
}

start().catch((err) => {
    console.error("Impossible de démarrer le serveur :", err);
    process.exit(1);
});
