import "dotenv/config";
import { app } from "./app.js";

const port = Number(process.env.PORT);

app.listen(port, () => {
  console.log(`EventHive listening on http://localhost:${port}`);
});