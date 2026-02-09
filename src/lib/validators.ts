import { z } from "zod";

export const createProjectSchema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must be at most 50 characters")
      .regex(/^[a-zA-Z0-9\s-]+$/, "Name can only contain letters, numbers, spaces, and hyphens"),
    description: z
      .string()
      .min(10, "Description must be at least 10 characters")
      .max(500, "Description must be at most 500 characters"),
    hasBmad: z.boolean(),
    hasBmadMd: z.boolean(),
    userName: z
      .string()
      .min(2, "User name must be at least 2 characters")
      .max(50, "User name must be at most 50 characters"),
    dialogLang: z.enum(["en", "fr"]),
    outputLang: z.enum(["en", "fr"]),
  })
  .refine((d) => d.hasBmad || d.hasBmadMd, {
    message: "At least one of BMAD or BMAD-MD must be selected",
    path: ["hasBmad"],
  });

export const createSessionSchema = z.object({
  projectId: z.string().min(1),
  agentSlug: z.string().min(1),
  agentName: z.string().min(1),
});

export const sendMessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(10000),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
