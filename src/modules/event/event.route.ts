import Router from "express";
import auth from "../../middleware/auth.middleware";
import {
  validateBody,
  validateParams,
} from "../../middleware/validate.middleware";
import { eventController } from "./event.controller";
import {
  createEventSchema,
  positiveIdSchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateBody(createEventSchema),
  eventController.createEvent,
);
router.get("/", eventController.getEvents);
router.get("/:id", validateParams(positiveIdSchema), eventController.getEvent);
router.patch(
  "/:id",
  auth("organizer"),
  validateParams(positiveIdSchema),
  validateBody(updateEventSchema),
  eventController.updateEvent,
);
router.delete(
  "/:id",
  auth("organizer"),
  validateParams(positiveIdSchema),
  eventController.deleteEvent,
);

export const eventRouter = router;
