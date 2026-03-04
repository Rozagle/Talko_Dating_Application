import { z } from 'zod';

export const signupSchema = z.object({
  fullname: z.string().min(3, "Full name must be at least 3 characters").max(50),
  email: z.string().email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password cannot be empty"),
});

export const onboardingSchema = z.object({
  fullname: z.string().min(3).max(50).optional(),
  bio: z.string().min(2, "Bio is required").max(150),
  age: z.coerce.number().min(18, "You must be at least 18 years old"),
  gender: z.enum(["Woman", "Man", "Prefer not to say", "Male", "Female", "Other"]),
  location: z.string().min(2, "Location is required"),
  language: z.array(z.string()).min(1, "Primary language selection is required"),
  relationshipGoal: z.string().min(1, "Relationship goal is required"),
  coreValue: z.string().min(1, "Core value selection is required"),
  interests: z.array(z.string())
    .min(1, "You must select at least one interest")
    .max(20),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  pronouns: z.string().optional(),
  height: z.coerce.number().optional(),
  zodiac: z.string().optional(),
  education: z.string().optional(),
  children: z.string().optional(),
  drinking: z.string().optional(),
  smoking: z.string().optional(),
  pets: z.array(z.string()).optional(),
  learningLanguages: z.array(z.string()).optional(),
  profilePicture: z.string().url().optional(),
});

export const updateProfileSchema = z.object({
  fullname: z.string().min(3).max(50).optional(),
  bio: z.string().max(150).optional(),
  age: z.coerce.number().min(18).optional(),
  gender: z.enum(["Woman", "Man", "Prefer not to say", "Male", "Female", "Other"]).optional(),
  location: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  height: z.coerce.number().optional(),
  weight: z.coerce.number().optional(),
  education: z.string().optional(),
  pronouns: z.string().optional(),
  orientation: z.string().optional(),
  maritalStatus: z.string().optional(),
  zodiac: z.string().optional(),
  religion: z.string().optional(),
  drinking: z.string().optional(),
  smoking: z.string().optional(),
  children: z.string().optional(),
  profilePicture: z.string().optional(),
  coreValue: z.array(z.string()).optional(),
  nationality: z.array(z.string()).optional(),
  ethnicity: z.array(z.string()).optional(),
  language: z.array(z.string()).optional(),
  learningLanguages: z.array(z.string()).optional(),
  relationshipGoal: z.array(z.string()).optional(),
  pets: z.array(z.string()).optional(),
  interests: z.array(z.string()).optional()
});