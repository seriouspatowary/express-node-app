import express from "express";
import cors from "cors";

import type {
  Application,
  Request,
  Response,
  NextFunction,
} from "express";

import paymentRoutes from "./routes/payment.routes.js";

const app: Application = express();

app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Fintech Payment API is running",
  });
});

app.use("/api/payments", paymentRoutes);

// Handle unknown routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use(
  (
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error instanceof SyntaxError && "body" in error) {
      res.status(400).json({
        success: false,
        message: "Invalid JSON body",
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
);

export default app;