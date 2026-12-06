import { logger, isValidObjectIdString } from '@librechat/data-schemas';
import type { TAdminFlagSource, TAdminFlagsResponse } from 'librechat-data-provider';
import type { AuditLogMethods, FlagMethods } from '@librechat/data-schemas';
import type { Response } from 'express';
import type { OversightAuditDeps } from '~/oversight/audit';
import type { ServerRequest } from '~/types/http';
import {
  QueryError,
  parseBoolean,
  parseCursor,
  parseEnum,
  parseLimit,
  parseObjectId,
  parseText,
} from '~/oversight/params';
import { createOversightAudit, resolveActor } from '~/oversight/audit';

const SCOPE = 'adminFlags';
const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;
const MAX_REASON_LENGTH = 500;
const MAX_NOTE_LENGTH = 500;
const SOURCES: ReadonlyArray<TAdminFlagSource> = ['keyword', 'manual'];

export interface AdminFlagsDeps extends OversightAuditDeps {
  listFlags: FlagMethods['listFlags'];
  resolveFlag: FlagMethods['resolveFlag'];
  recordAuditEntry: AuditLogMethods['recordAuditEntry'];
}

type Handler = (req: ServerRequest, res: Response) => Promise<Response>;

/** Creates the `/api/admin/flags` handlers; resolving a flag (with an optional note) is audited. */
export function createAdminFlagsHandlers(deps: AdminFlagsDeps): {
  listFlags: Handler;
  resolveFlag: Handler;
} {
  const { listFlags, resolveFlag } = deps;
  const emitAudit = createOversightAudit(deps, SCOPE);

  async function listFlagsHandler(req: ServerRequest, res: Response): Promise<Response> {
    try {
      const actor = resolveActor(req);
      if (!actor) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      const query = req.query as Record<string, unknown>;
      const filters = {
        cursor: parseCursor(query.cursor),
        limit: parseLimit(query.limit, DEFAULT_LIMIT, MAX_LIMIT),
        resolved: parseBoolean(query.resolved, 'resolved'),
        reason: parseText(query.reason, 'reason', { max: MAX_REASON_LENGTH }),
        source: parseEnum(query.source, 'source', SOURCES),
        userId: parseObjectId(query.userId, 'userId'),
      };
      const page = await listFlags(filters);
      /** Flag rows carry conversation titles, owners and reasons, so a non-empty page is a
       * disclosure and is audited like a conversation list page. */
      if (page.flags.length > 0) {
        try {
          await emitAudit({
            action: 'conversation.listed',
            actor,
            target: { type: 'list', id: filters.userId, name: 'flags' },
            metadata: {
              returned: page.flags.length,
              conversationIds: [...new Set(page.flags.map((f) => f.conversationId))].join(','),
              ownerIds: [...new Set(page.flags.map((f) => f.userId))].join(','),
              userId: filters.userId ?? null,
              resolved: filters.resolved ?? null,
              reason: filters.reason ?? null,
              source: filters.source ?? null,
              page: filters.cursor ? 'next' : 'first',
            },
            req,
          });
        } catch (auditError) {
          logger.error(
            `[${SCOPE}] flag list audit failed (fail-closed); withholding results`,
            auditError,
          );
          return res.status(500).json({ error: 'Failed to record audit entry' });
        }
      }
      const body: TAdminFlagsResponse = { flags: page.flags, nextCursor: page.nextCursor };
      return res.status(200).json(body);
    } catch (error) {
      if (error instanceof QueryError) {
        return res.status(400).json({ error: error.message });
      }
      logger.error(`[${SCOPE}] listFlags error:`, error);
      return res.status(500).json({ error: 'Failed to list flags' });
    }
  }

  async function resolveFlagHandler(req: ServerRequest, res: Response): Promise<Response> {
    try {
      const actor = resolveActor(req);
      if (!actor) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      const { id } = req.params as { id?: string };
      if (!id || !isValidObjectIdString(id)) {
        return res.status(400).json({ error: 'Invalid flag ID format' });
      }
      const { note } = (req.body ?? {}) as { note?: unknown };
      const flag = await resolveFlag(
        id,
        actor.userId,
        parseText(note, 'note', { max: MAX_NOTE_LENGTH }),
      );
      if (!flag) {
        return res.status(404).json({ error: 'Flag not found' });
      }
      try {
        await emitAudit({
          action: 'conversation.flag_resolved',
          actor,
          conversationId: flag.conversationId,
          title: flag.conversationId,
          metadata: {
            flagId: flag.id,
            reason: flag.reason,
            ownerId: flag.userId,
            note: flag.note ?? null,
          },
          req,
        });
      } catch (auditError) {
        /** Fail-closed: the resolution is persisted and a retry re-audits, so no rollback. */
        logger.error(`[${SCOPE}] resolve audit failed (fail-closed)`, auditError);
        return res.status(500).json({ error: 'Failed to record audit entry' });
      }
      return res.status(200).json(flag);
    } catch (error) {
      if (error instanceof QueryError) {
        return res.status(400).json({ error: error.message });
      }
      logger.error(`[${SCOPE}] resolveFlag error:`, error);
      return res.status(500).json({ error: 'Failed to resolve flag' });
    }
  }

  return { listFlags: listFlagsHandler, resolveFlag: resolveFlagHandler };
}
