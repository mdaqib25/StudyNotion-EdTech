import { Pool } from "pg";
import dotenv from "dotenv";
dotenv.config();

// create a connection pool 
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
});

// TEST CONNECTION 

const connectDB = async () => {
    try {
        const client = await pool.connect();
        console.log("postgreSQL Connected Successfully");
        client.release();
    } catch (error) {
        console.error("PostgreSQL Connection Error:", error);
        process.exit(1);
    }
};



export { pool, connectDB };

