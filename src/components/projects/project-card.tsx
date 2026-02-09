"use client";

import Link from "next/link";
import { MoreVertical, Trash2, FolderOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
  onDelete: (project: Project) => void;
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const statusColors = {
    creating: "bg-yellow-500",
    ready: "bg-green-500",
    error: "bg-red-500",
  };

  const statusLabels = {
    creating: "Creating",
    ready: "Ready",
    error: "Error",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <CardDescription className="mt-2 line-clamp-2">
              {project.description}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(project)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {project.hasBmad && (
            <Badge variant="secondary">BMAD</Badge>
          )}
          {project.hasBmadMd && (
            <Badge variant="secondary">BMAD-MD</Badge>
          )}
          <Badge variant="outline">{project.dialogLang.toUpperCase()}</Badge>
          <div className="flex items-center gap-1 ml-auto">
            <span
              className={`h-2 w-2 rounded-full ${statusColors[project.status]}`}
            />
            <span className="text-xs text-muted-foreground">
              {statusLabels[project.status]}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" disabled={project.status !== "ready"}>
          <Link href={`/projects/${project.id}`}>
            <FolderOpen className="h-4 w-4 mr-2" />
            Open Project
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
