import { cn } from '@/utils/helpers';

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("shimmer rounded-xl bg-slate-100", className)}
      {...props}
    />
  );
}
export default Skeleton;
