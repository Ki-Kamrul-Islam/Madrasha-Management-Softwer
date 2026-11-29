import { cn } from "../../utils/cn.js";

export default function Card({ className, ...props }) {
  return <section className={cn("rounded-panel border border-border bg-card p-5 shadow-panel", className)} {...props} />;
}
