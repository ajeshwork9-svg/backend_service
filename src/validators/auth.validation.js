import {z} from "zod";

export const RegisterSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6).max(50),
  contactNumber: z
    .string()
        .regex(/^\d{10}$/, "Contact number must be exactly 10 digits")
    .or(z.number().refine((val) => val.toString().length === 10, "Contact number must be exactly 10 digits"))
    .optional(),
  bio: z.string().optional(),
  role: z.string().optional(),
  status: z.string().optional(),
});

export const LoginSchema = z.object({
    email : z.email(),
    password: z.string(), 
    latitude: z.number().nullable().optional(),
    longitude: z.number().nullable().optional(),
    device: z.string().optional(),
    ipAddress: z.string().optional(),
})