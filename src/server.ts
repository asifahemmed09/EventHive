import app from "./app";
import config from "./config/env";

const main = () => {
  app.listen(config.port, () => {
    console.log(`Server is running on port: ${config.port}`);
  });
};

main();
