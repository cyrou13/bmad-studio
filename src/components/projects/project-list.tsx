"use client";

import { FolderPlus } from "lucide-react";
import Link from "next/link";
import { ProjectCard } from "./project-card";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types/project";

interface ProjectListProps {
  projects: Project[];
  onDelete: (project: Project) => void;
}

export function ProjectList({ projects, onDelete }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <FolderPlus className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-semibold mb-2">No projects yet</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Create your first project to start using BMAD agents for agile development.
        </p>
        <Button asChild size="lg">
          <Link href="/projects/new">
            <FolderPlus className="h-5 w-5 mr-2" />
            Create Project
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your BMAD projects and agents
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <FolderPlus className="h-4 w-4 mr-2" />
            New Project
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
