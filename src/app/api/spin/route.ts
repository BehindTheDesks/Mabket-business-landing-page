import { NextResponse } from "next/server";
import { spinWheel, spinsLeft } from "../../../utils/marketplace";
import { isPlayerId } from "../../spin/contact";

export const dynamic = "force-dynamic";

const STATUS = { no_prizes: 503, bad_contact: 400, no_spins: 403, failed: 503 } as const;

/** POST { contact: anonymous browser ID } spins once; POST { contact, check: true } only says how many spins are left */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const contact = body?.contact;
  if (!isPlayerId(contact)) return NextResponse.json({ code: "bad_contact", error: "Something went wrong. Refresh the page and try again." }, { status: 400 });
  const result = body.check === true ? await spinsLeft(contact) : await spinWheel(contact);
  return NextResponse.json(result, { status: "code" in result ? STATUS[result.code] : 200 });
}
