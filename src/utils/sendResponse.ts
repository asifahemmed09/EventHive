import type { Response } from "express";
import type { IResponse } from "../types";

const sendResponse = <T>(res: Response, response: IResponse<T>) => {
  res.status(response.statusCode).json({
    success: response.success,
    message: response.message,
    data: response.data,
    error: response.error,
  });
};

export default sendResponse;
