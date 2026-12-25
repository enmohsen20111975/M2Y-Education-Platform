import { db } from "./client";

/**
 * Canonical audit trail DAL (Constitution §9: admin actions are audited
 * server-side). Every sensitive action writes an immutable audit row here.
 */

export interface AuditEventInput {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface AuditLogDto {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  metadataJson: string | null;
  createdAt: Date;
}

function toDto(row: {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  metadataJson: string | null;
  createdAt: Date;
}): AuditLogDto {
  return {
    id: row.id,
    actorId: row.actorId,
    actorEmail: row.actorEmail,
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId,
    metadataJson: row.metadataJson,
    createdAt: row.createdAt,
  };
}

export async function recordAudit(event: AuditEventInput): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId: event.actorId ?? null,
      actorEmail: event.actorEmail ?? null,
      action: event.action,
      entityType: event.entityType ?? null,
      entityId: event.entityId ?? null,
      metadataJson: event.metadata ? JSON.stringify(event.metadata) : null,
    },
  });
}

export async function listAuditLogs(options?: {
  limit?: number;
  offset?: number;
}): Promise<{ logs: AuditLogDto[]; total: number }> {
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const offset = Math.max(options?.offset ?? 0, 0);
  const [rows, total] = await Promise.all([
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    db.auditLog.count(),
  ]);
  return { logs: rows.map(toDto), total };
}

export async function countAuditLogs(): Promise<number> {
  return db.auditLog.count();
}
