import { cn } from "@/lib/utils";

export default function Scrollable({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "scrollbar-hide absolute top-0 left-0 h-full w-full overflow-y-auto",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
