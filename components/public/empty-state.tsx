import { cn } from '@utils/cn';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

interface EmptyStateProps {
  title?: string;
  message?: string;
  className?: string;
}

/**
 * Shared accessible empty state for public pages.
 * Announces via role="status" (implicit aria-live="polite").
 */
export function EmptyState({ title = 'Nothing here yet', message, className }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center',
        className,
      )}
    >
      <Heading as="h3" size="md" className="text-slate-950">
        {title}
      </Heading>
      {message ? <Text className="mt-3 text-sm leading-7 text-slate-600">{message}</Text> : null}
    </div>
  );
}
