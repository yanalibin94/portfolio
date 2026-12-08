import { NextResponse } from "next/server";

import { site } from "@/content/site";

export async function POST(request: Request) {
  let message = "";
  let from = "";
  let gotcha = "";
  try {
    const body = (await request.json()) as { message?: unknown; from?: unknown; _gotcha?: unknown };
    message = typeof body.message === "string" ? body.message.trim() : "";
    from = typeof body.from === "string" ? body.from.trim() : "";
    gotcha = typeof body._gotcha === "string" ? body._gotcha.trim() : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (gotcha) {
    return NextResponse.json({ ok: true });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) {
    return NextResponse.json({ ok: false, error: "Add your email in From." }, { status: 400 });
  }

  if (message.length < 2 || message.length > 5000) {
    return NextResponse.json({ ok: false, error: "Write a short message first." }, { status: 400 });
  }

  const res = await fetch(`https://flowform.to/${encodeURIComponent(site.email)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      from,
      email: from,
      replyTo: from,
      message,
      source: "yana-portfolio",
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ ok: false, error: "Could not send. Try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
