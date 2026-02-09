"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSocket } from "@/hooks/use-socket";

interface InstallStep {
  label: string;
  status: "pending" | "running" | "done" | "error";
}

interface InstallProgressProps {
  projectId: string;
  onComplete: () => void;
  onError: (error: string) => void;
}

export function InstallProgress({ projectId, onComplete, onError }: InstallProgressProps) {
  const socket = useSocket();
  const [steps, setSteps] = useState<InstallStep[]>([
    { label: "Creating workspace", status: "done" },
    { label: "Installing BMAD packages", status: "pending" },
    { label: "Configuring agents", status: "pending" },
    { label: "Finalizing setup", status: "pending" },
  ]);

  useEffect(() => {
    if (!socket) return;

    // Join project room
    socket.emit("join:project", projectId);

    // Listen for installation progress
    socket.on("install:step", (data: { projectId: string; step: string; status: string }) => {
      if (data.projectId !== projectId) return;

      setSteps((prev) => {
        const newSteps = [...prev];

        // Update or add step
        const stepIndex = newSteps.findIndex((s) =>
          data.step.toLowerCase().includes(s.label.toLowerCase()) ||
          s.label.toLowerCase().includes(data.step.toLowerCase())
        );

        if (stepIndex >= 0) {
          newSteps[stepIndex].status = data.status as any;
        } else {
          // Add new step if not found
          newSteps.push({
            label: data.step,
            status: data.status as any,
          });
        }

        return newSteps;
      });
    });

    socket.on("install:complete", (data: { projectId: string }) => {
      if (data.projectId !== projectId) return;

      setSteps((prev) =>
        prev.map((step) => ({
          ...step,
          status: step.status === "pending" ? "done" : step.status,
        }))
      );

      setTimeout(() => {
        onComplete();
      }, 1000);
    });

    socket.on("install:error", (data: { projectId: string; error: string }) => {
      if (data.projectId !== projectId) return;
      onError(data.error);
    });

    return () => {
      socket.off("install:step");
      socket.off("install:complete");
      socket.off("install:error");
    };
  }, [socket, projectId, onComplete, onError]);

  const getStatusIcon = (status: InstallStep["status"]) => {
    switch (status) {
      case "done":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "running":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      case "error":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Setting up your project</CardTitle>
        <CardDescription>
          Installing BMAD packages and configuring agents...
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="mt-0.5">{getStatusIcon(step.status)}</div>
              <div className="flex-1">
                <p className="text-sm font-medium">{step.label}</p>
                {step.status === "running" && (
                  <p className="text-xs text-muted-foreground mt-0.5">In progress...</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
