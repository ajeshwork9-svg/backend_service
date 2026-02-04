import {z} from "zod";

export const RegisterSchema = z.object({
    name: z.string(),
    email : z.email(),
    password: z.string(),
    role : z.string().optional(),
    status : z.string().optional() 
})

export const LoginSchema = z.object({
    email : z.email(),
    password: z.string(), 
})