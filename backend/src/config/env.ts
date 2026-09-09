import dotenv from "dotenv";

dotenv.config();

const parsed_port = Number(process.env.PORT);

const PORT = Number.isInteger(parsed_port) ? parsed_port : 3000;

const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret12345!";

export { PORT, JWT_SECRET };