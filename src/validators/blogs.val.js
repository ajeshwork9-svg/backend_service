import {z} from "zod"

export const blogSchema =  z.object({
    title : z.string("Title is required!"),
    content : z.string("Content is required"),
    category : z.string("Category is required!")
})

export const UpdateblogSchema =  z.object({
    title : z.string("Title is required!").optional(),
    content : z.string("Content is required").optional(),
    category : z.string("Category is required!").optional()
})


