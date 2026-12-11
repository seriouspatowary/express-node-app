import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";



export async function POST(request: Request) {
  try {
    const secret = process.env.WEBHOOK_SECRET;
    const apiUrl = process.env.API_URL;

    if (!secret || !apiUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "Server configuration missing",
        },
        { status: 500 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("orderId" in body) ||
      typeof body.orderId !== "string" ||
      !body.orderId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID is required",
        },
        { status: 400 }
      );
    }

    const payload = JSON.stringify({
      orderId: body.orderId,
      status: "SUCCESS",
    });

    const signature = createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const response = await fetch(
      `${apiUrl}/api/payments/webhook`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-signature": signature,
        },
        body: payload,
      }
    );

    const result: unknown = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to simulate payment",
      },
      { status: 500 }
    );
  }
}