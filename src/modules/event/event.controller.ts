import type { Request, Response, NextFunction } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await eventService.createEvent(req.user!.id, req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const data = await eventService.getEvents(search);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await eventService.getEventById(Number(req.params.id));
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await eventService.updateEvent(
      Number(req.params.id),
      req.user!.id,
      req.user!.role,
      req.body,
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await eventService.deleteEvent(
      Number(req.params.id),
      req.user!.id,
      req.user!.role,
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
};
