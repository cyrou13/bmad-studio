"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { InstallProgress } from "./install-progress";
import { InstallDebugWindow } from "./install-debug-window";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { CreateProjectInput } from "@/types/project";

export function ProjectForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdProject, setCreatedProject] = useState<{ id: string; name: string } | null>(null);
  const [formData, setFormData] = useState<CreateProjectInput>({
    name: "",
    description: "",
    hasBmad: true,
    hasBmadMd: false,
    userName: "",
    dialogLang: "en",
    outputLang: "en",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    // Client-side validation
    const newErrors: Record<string, string> = {};

    if (formData.name.length < 3 || formData.name.length > 50) {
      newErrors.name = "Name must be between 3 and 50 characters";
    }
    if (!/^[a-zA-Z0-9\s-]+$/.test(formData.name)) {
      newErrors.name = "Name can only contain letters, numbers, spaces, and hyphens";
    }
    if (formData.description.length > 500) {
      newErrors.description = "Description must be at most 500 characters";
    }
    if (!formData.hasBmad && !formData.hasBmadMd) {
      newErrors.hasBmad = "At least one of BMAD or BMAD-MD must be selected";
    }
    if (formData.userName.length < 2 || formData.userName.length > 50) {
      newErrors.userName = "User name must be between 2 and 50 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 400 && data.error) {
          toast({
            variant: "destructive",
            title: "Validation Error",
            description: data.error,
          });
          if (data.error.includes("name already exists")) {
            setErrors({ name: data.error });
          }
        } else {
          throw new Error(data.error || "Failed to create project");
        }
        return;
      }

      toast({
        title: "Project Created",
        description: `${data.project.name} is being set up...`,
      });

      // Show installation progress instead of redirecting immediately
      setCreatedProject({ id: data.project.id, name: data.project.name });
      setIsSubmitting(false);
    } catch (error) {
      console.error("Failed to create project:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create project. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show installation progress if project was created
  if (createdProject) {
    return (
      <div className="space-y-4">
        <div className="max-w-2xl">
          <InstallProgress
            projectId={createdProject.id}
            onComplete={() => {
              toast({
                title: "Setup Complete",
                description: `${createdProject.name} is ready to use!`,
              });
              router.push(`/projects/${createdProject.id}`);
            }}
            onError={(error) => {
              toast({
                variant: "destructive",
                title: "Setup Failed",
                description: error,
              });
              // Stay on this page so user can see the error
            }}
          />
        </div>

        {/* Debug window for monitoring installation logs */}
        <InstallDebugWindow
          projectId={createdProject.id}
          projectName={createdProject.name}
          onClose={() => {
            // Optional: allow closing the debug window
          }}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Create New Project</CardTitle>
          <CardDescription>
            Set up a new BMAD project to start working with AI agents
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Project Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="My Awesome Project"
              required
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your project (optional)..."
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description}</p>
            )}
          </div>

          {/* BMAD Options */}
          <div className="space-y-4">
            <Label>
              BMAD Options <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="hasBmad"
                  checked={formData.hasBmad}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, hasBmad: checked as boolean })
                  }
                />
                <Label htmlFor="hasBmad" className="font-normal cursor-pointer">
                  BMAD Method
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="hasBmadMd"
                  checked={formData.hasBmadMd}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, hasBmadMd: checked as boolean })
                  }
                />
                <Label htmlFor="hasBmadMd" className="font-normal cursor-pointer">
                  BMAD-MD (Medical Device)
                </Label>
              </div>
            </div>
            {errors.hasBmad && (
              <p className="text-sm text-destructive">{errors.hasBmad}</p>
            )}
          </div>

          {/* User Name */}
          <div className="space-y-2">
            <Label htmlFor="userName">
              Your Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="userName"
              value={formData.userName}
              onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
              placeholder="John Doe"
              required
            />
            {errors.userName && (
              <p className="text-sm text-destructive">{errors.userName}</p>
            )}
          </div>

          {/* Languages */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dialogLang">
                Dialog Language <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.dialogLang}
                onValueChange={(value) =>
                  setFormData({ ...formData, dialogLang: value as "en" | "fr" })
                }
              >
                <SelectTrigger id="dialogLang">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="outputLang">
                Output Language <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.outputLang}
                onValueChange={(value) =>
                  setFormData({ ...formData, outputLang: value as "en" | "fr" })
                }
              >
                <SelectTrigger id="outputLang">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Project"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
