import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { ContentTypes, getTagByKey } from 'librechat-data-provider';
import type {
  TAdminGeneration,
  TMessageContentParts,
  TAdminGenerationStatus,
  TAdminConversationMessage,
} from 'librechat-data-provider';
import type { TFeedbackTagKey } from 'librechat-data-provider';
import type { ReactNode } from 'react';
import type { TranslationKeys } from '~/hooks';
import { formatDate, formatInt, formatMs } from './format';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';
import Pill from './Pill';

const textOf = (part: TMessageContentParts): string | null => {
  if (part.type !== ContentTypes.TEXT) {
    return null;
  }
  if (typeof part.text === 'string') {
    return part.text;
  }
  return part.text?.value ?? null;
};

type TSegment = { text: string; steered: boolean };

/**
 * Body of a message: adjacent text parts are joined, and a message the user sent while the
 * reply was generating keeps its place. Falls back to the legacy `text` field.
 */
const segmentsOf = (message: TAdminConversationMessage): TSegment[] => {
  const segments: TSegment[] = [];
  for (const part of message.content ?? []) {
    if (part.type === ContentTypes.STEER) {
      segments.push({ text: part.steer, steered: true });
      continue;
    }
    const text = textOf(part);
    if (text == null) {
      continue;
    }
    const previous = segments[segments.length - 1];
    if (previous && !previous.steered) {
      previous.text = `${previous.text}\n\n${text}`;
    } else {
      segments.push({ text, steered: false });
    }
  }
  return segments.length > 0 ? segments : [{ text: message.text, steered: false }];
};

type TMetaEntry = { term: TranslationKeys; value: ReactNode };

/** Tag labels live on the shared registry (`other` reads `com_ui_feedback_tag_other_issue`). */
const feedbackTagKey = (key: TFeedbackTagKey): TranslationKeys =>
  (getTagByKey(key)?.label ?? `com_ui_feedback_tag_${key}`) as TranslationKeys;

const statusKeys: Record<Exclude<TAdminGenerationStatus, 'ok'>, TranslationKeys> = {
  error: 'com_admin_generation_error',
  aborted: 'com_admin_generation_aborted',
};

function Meta({ generation }: { generation: TAdminGeneration }) {
  const localize = useLocalize();
  const entries: TMetaEntry[] = [
    { term: 'com_ui_model', value: generation.model },
    {
      term: 'com_admin_col_tokens',
      value: localize('com_admin_meta_tokens', {
        0: formatInt(generation.promptTokens),
        1: formatInt(generation.completionTokens),
      }),
    },
    {
      term: 'com_admin_meta_ttft_term',
      value: localize('com_admin_meta_ttft', { 0: formatMs(generation.ttftMs) }),
    },
    {
      term: 'com_admin_meta_duration_term',
      value: localize('com_admin_meta_duration', { 0: formatMs(generation.durationMs) }),
    },
  ];
  if (generation.toolCalls.length > 0) {
    entries.push({
      term: 'com_admin_meta_tools_term',
      value: localize('com_admin_meta_tools', { 0: generation.toolCalls.join(', ') }),
    });
  }
  if (generation.ragChunks > 0) {
    entries.push({
      term: 'com_admin_meta_rag_term',
      value: localize('com_admin_meta_rag', { 0: formatInt(generation.ragChunks) }),
    });
  }
  if (generation.status !== 'ok') {
    const status = localize(statusKeys[generation.status]);
    entries.push({
      term: 'com_admin_col_status',
      value: (
        <Pill tone="destructive">
          {generation.errorType ? `${status}: ${generation.errorType}` : status}
        </Pill>
      ),
    });
  }
  return (
    <dl
      aria-label={localize('com_admin_meta_label')}
      className="text-text-tertiary mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
    >
      {entries.map((entry) => (
        <div key={entry.term} className="tabular-nums">
          <dt className="sr-only">{localize(entry.term)}</dt>
          <dd>{entry.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Message({ message }: { message: TAdminConversationMessage }) {
  const localize = useLocalize();
  const roleKey = message.isCreatedByUser ? 'com_ui_user' : 'com_ui_assistant';
  const FeedbackIcon = message.feedback?.rating === 'thumbsUp' ? ThumbsUp : ThumbsDown;
  const feedbackTag = message.feedback?.tag && localize(feedbackTagKey(message.feedback.tag.key));

  return (
    <article
      aria-label={localize(roleKey)}
      className={cn(
        'rounded-lg border p-4',
        message.isCreatedByUser
          ? 'border-border-light bg-surface-primary-alt'
          : 'border-border-medium bg-surface-primary',
      )}
    >
      <header className="text-text-secondary mb-2 flex flex-wrap items-center gap-2 text-xs">
        <Pill>{localize(roleKey)}</Pill>
        <span>{message.sender}</span>
        <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
        {message.error && <Pill tone="destructive">{localize('com_ui_error')}</Pill>}
        {message.feedback && (
          <span
            role="img"
            aria-label={localize(
              message.feedback.rating === 'thumbsUp'
                ? 'com_admin_feedback_up'
                : 'com_admin_feedback_down',
            )}
            title={feedbackTag || undefined}
            className="ml-auto inline-flex items-center gap-1"
          >
            <FeedbackIcon className="size-4" aria-hidden="true" />
            {feedbackTag && <span className="text-text-tertiary">{feedbackTag}</span>}
            {message.feedback.text && (
              <span className="text-text-tertiary">{message.feedback.text}</span>
            )}
          </span>
        )}
      </header>
      {segmentsOf(message).map((segment, index) =>
        segment.steered ? (
          <div key={index} className="border-border-medium my-2 border-l-2 pl-3">
            <Pill>{localize('com_ui_user')}</Pill>
            <p className="text-text-primary mt-1 text-sm break-words whitespace-pre-wrap">
              {segment.text}
            </p>
          </div>
        ) : (
          <p key={index} className="text-text-primary text-sm break-words whitespace-pre-wrap">
            {segment.text}
          </p>
        ),
      )}
      {message.generation && <Meta generation={message.generation} />}
    </article>
  );
}
