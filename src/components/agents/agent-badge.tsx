import { Badge } from "@/components/ui/badge";

interface AgentBadgeProps {
  status: "available" | "busy" | "offline";
}

export function AgentBadge({ status }: AgentBadgeProps) {
  const variants = {
    available: { label: "Available", className: "bg-green-500/10 text-green-500" },
    busy: { label: "Busy", className: "bg-yellow-500/10 text-yellow-500" },
    offline: { label: "Offline", className: "bg-gray-500/10 text-gray-500" },
  };

  const variant = variants[status];

  return (
    <Badge variant="outline" className={variant.className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5" />
      {variant.label}
    </Badge>
  );
}
