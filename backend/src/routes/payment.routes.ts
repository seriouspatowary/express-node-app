import express, { type Router } from "express";

import {
  createPaymentController,
  webhookController,
  getPaymentsController,
} from "../controllers/payment.controller.js";

import { verifyWebhook } from "../middlewares/webhook.middleware.js";

const router: Router = express.Router();

router.post(
  "/create",
  express.json(),
  createPaymentController
);

router.post(
  "/webhook",
  express.raw({
    type: "application/json",
    limit: "100kb",
  }),
  verifyWebhook,
  webhookController
);

router.get("/", getPaymentsController);

export default router;