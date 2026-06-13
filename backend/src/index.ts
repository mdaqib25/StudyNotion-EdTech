import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./config/db.js";
import { initDb } from "./config/initDb.js";

const PORT = process.env.PORT || 4000;

connectDB()
    .then(() => initDb())
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("Database Connection failed", error);
        process.exit(1);
    });

