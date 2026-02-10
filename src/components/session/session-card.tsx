import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MessageSquare, PlayCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Session } from "@/types/session";

interface SessionCardProps {
  session: Session;
  onResume: (sessionId: string) => void;
}

export function SessionCard({ session, onResume }: SessionCardProps) {
  const messageCount = JSON.parse(session.messages || "[]").length;

  const statusColors = {
    active: "bg-green-500",
    completed: "bg-blue-500",
    stopped: "bg-gray-500",
    error: "bg-red-500",
  };

  const statusLabels = {
    active: "Active",
    completed: "Completed",
    stopped: "Stopped",
    error: "Error",
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid="session-card">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold">{session.agentName}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {session.agentSlug}
            </p>
          </div>
          <Badge
            variant="outline"
            className="flex items-center gap-1"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                statusColors[session.status as keyof typeof statusColors]
              }`}
            />
            {statusLabels[session.status as keyof typeof statusLabels]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{messageCount} messages</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onResume(session.id)}
        >
          <PlayCircle className="h-4 w-4 mr-2" />
          Resume Session
        </Button>
      </CardFooter>
    </Card>
  );
}
