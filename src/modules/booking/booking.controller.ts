import type { Request, Response, NextFunction } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const bookEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await bookingService.bookEvent(req.user!.id, req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await bookingService.getBookings(req.user!.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await bookingService.cancelBooking(
      Number(req.params.id),
      req.user!.id,
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = { bookEvent, getBookings, cancelBooking };
