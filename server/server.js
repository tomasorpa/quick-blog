import express from "express";
import cors from "cors";
import "dotenv/config";
import { dbConnection } from "./configs/dbConnection.js";
import adminRouter from "./routes/adminRoutes.js";
import blogRouter from "./routes/blogRouter.js";
const app = express();
await dbConnection();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("API is working");
});
app.use("/api/admin", adminRouter);
app.use("/api/blog", blogRouter);
app.listen(PORT, () => {
  console.log("PORT:" + PORT);
});
export default app;
//middleware
