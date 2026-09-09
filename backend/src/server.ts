import express from "express";
import { PORT } from "./config/env";
import routes from "./routes/index";

const app = express();

app.use(express.json());

app.use(routes);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});