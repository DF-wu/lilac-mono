import { cn } from "cn";
import logo from "../assets/logo.svg";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "brand inline-flex items-center gap-2 whitespace-nowrap text-lg font-semibold",
        className,
      )}
    >
      <img src={logo} alt="" className="size-[1.25em] shrink-0" />
      Catalina Mono
    </span>
  );
}
