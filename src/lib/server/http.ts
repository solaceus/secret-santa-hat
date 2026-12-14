import "server-only";
import { NextResponse } from "next/server";
import { isValidCode, normalizeCode } from "./security";

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const error = (message: string, status: number, extra: Record<string, unknown> = {}) =>
  json({ error: message, ...extra }, status);

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function codeFrom(params: Promise<{ code: string }>): Promise<string | null> {
  const code = normalizeCode((await params).code ?? "");
  return isValidCode(code) ? code : null;
}

export function handleError(err: unknown) {
  console.error(err);
  return error("Something went wrong in the North Pole workshop. Please try again.", 500);
}
