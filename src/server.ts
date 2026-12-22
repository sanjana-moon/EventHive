import app from "./app";
import config from "./config/index";

const main = async () => {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
};

main();