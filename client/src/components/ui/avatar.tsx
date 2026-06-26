import { cn, initials } from '@/lib/utils';

export function Avatar({
  src,
  firstName,
  lastName,
  className,
}: {
  src?: string | null;
  firstName?: string;
  lastName?: string;
  className?: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={`${firstName ?? ''} ${lastName ?? ''}`.trim()}
        className={cn('rounded-full object-cover ring-2 ring-border', className)}
      />
    );
  }
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-bold text-white ring-2 ring-border',
        className,
      )}
    >
      {initials(firstName, lastName)}
    </div>
  );
}
