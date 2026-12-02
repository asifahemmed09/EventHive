import express, {
  type Application,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import sendResponse from "./utils/sendResponse";
import errorHandler from "./middleware/errorHandler.middleware";

//* application instance
const app: Application = express();


//* 404 route handler
app.use((req: Request, res: Response, next: NextFunction) => {
  sendResponse(res, {
    statusCode: 404,
    success: false,
    message: "Route not found",
  });
});


//* global error handler
app.use(errorHandler);

export default app;
