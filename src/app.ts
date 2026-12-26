import "dotenv/config";
import express from "express";
import routes from "./routes";

const app = express();
app.use(express.json());

app.use("/api", routes);

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
