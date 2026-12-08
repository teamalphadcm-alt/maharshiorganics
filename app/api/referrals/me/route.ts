import { randomBytes } from "crypto";
import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

/** The signed-in customer's referral code (created on first use) and how many people signed up with it. */
export const GET = route(async () => {
  const auth = await requireUser();
  let user = await db.user.findUniqueOrThrow({ where: { id: auth.id }, select: { referralCode: true } });
  if (!user.referralCode) {
    // Retry on the rare collision with an existing code.
    for (let attempt = 0; attempt < 5 && !user.referralCode; attempt++) {
      const code = `MO${randomBytes(4).toString("hex").toUpperCase()}`;
      const taken = await db.user.findUnique({ where: { referralCode: code }, select: { id: true } });
      if (!taken) user = await db.user.update({ where: { id: auth.id }, data: { referralCode: code }, select: { referralCode: true } });
    }
  }
  const used = await db.referral.count({ where: { referrerId: auth.id } });
  return ok({ code: user.referralCode, used });
});
