import Router from "express";
import auth from "../../middleware/auth.middleware";
import {
  validateBody,
  validateParams,
} from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import { bookingIdSchema, bookingSchema } from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  validateBody(bookingSchema),
  bookingController.bookEvent,
);
router.get("/", auth("attendee", "organizer"), bookingController.getBookings);
router.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  validateParams(bookingIdSchema),
  bookingController.cancelBooking,
);

export const bookingRouter = router;
