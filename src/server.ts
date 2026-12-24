import app from "./app";
import config from "./config/index";
import { initDB } from "./config/db";

const main = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
};

main();

export default app;