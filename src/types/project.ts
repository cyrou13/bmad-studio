export type ProjectStatus = "creating" | "ready" | "error";
export type Lang = "en" | "fr";

export interface Project {
  id: string;
  name: string;
  description: string;
  path: string;
  hasBmad: boolean;
  hasBmadMd: boolean;
  userName: string;
  dialogLang: Lang;
  outputLang: Lang;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  hasBmad: boolean;
  hasBmadMd: boolean;
  userName: string;
  dialogLang: Lang;
  outputLang: Lang;
}
