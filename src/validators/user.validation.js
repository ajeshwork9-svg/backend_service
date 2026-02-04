import {z} from "zod";

export const updateuserSchema = z.object({
    name: z.string().optional(),
    email : z.email().optional(),
    password: z.string().optional(),
    contactNumber: z.string().min(10).max(15).optional(),
    role : z.string().optional(),
    status : z.string().optional() , 
})

export const updatePassSchema = z.object({
    oldpassword : z.string(),
    newpassword : z.string().min(6),
})

export const myprofileSchema = z.object({
    name: z.string().optional(),
    email : z.email().optional(),
    bio : z.string().optional(),
    contactNumber: z.string().min(10).max(15).optional(),
    
})