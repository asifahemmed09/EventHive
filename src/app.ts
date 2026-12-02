import express, {
  type Application,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import sendResponse from "./utils/sendResponse";
import errorHandler from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.route";

//* application instance
const app: Application = express();

//* middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//* routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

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
