import { NextResponse } from "next/server";
import { PRODUCTS } from "@/core/products/registry";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    platform: "M2Y-Education-Platform",
    wave: "W1-baseline",
    products: PRODUCTS.map((p) => p.id),
    timestamp: new Date().toISOString(),
  });
}
