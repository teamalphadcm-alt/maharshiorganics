import "server-only";
import { db } from "@/lib/server/db";

/** Records an admin action. Awaited, so a failed audit write fails the action rather than go unlogged. */
export async function audit(params: {
  actorId?: string;
  action: string;
  entity: string;
  entityId?: string;
  meta?: Record<string, unknown>;
  ip?: string;
}): Promise<void> {
  await db.adminAuditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      meta: params.meta as never,
      ipAddress: params.ip?.slice(0, 64),
    },
  });
}
