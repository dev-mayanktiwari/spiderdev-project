import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./db.js";

await connectDB();

app.listen(process.env.PORT, () =>
  console.log(`listening on ${process.env.BASE_URL}`),
);
