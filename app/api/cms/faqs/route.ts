import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";

/** Active FAQs grouped by topic, in display order. */
export const GET = route(async () => {
  const items = await db.faqItem.findMany({
    where: { isActive: true },
    orderBy: [{ group: "asc" }, { sortOrder: "asc" }],
    select: { id: true, group: true, question: true, answer: true },
  });
  const groups: Record<string, { id: string; question: string; answer: string }[]> = {};
  for (const i of items) {
    (groups[i.group] ??= []).push({ id: i.id, question: i.question, answer: i.answer });
  }
  return ok({ groups });
});
