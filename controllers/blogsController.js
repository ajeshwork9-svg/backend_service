import Blogs from "../models/blogs.js";



//create

export const createBlogController = async(req,res)=>{
    const userId = req.user.id;
    const {tittle,description} = req.body;
    if (!userId)
    {
        return res.status(404).json({message:"user not found"})
    }
    if (!tittle || !description)
    {
        return res.status(404).json({message: "Tittle and description is required"})
    }
    const blog = await Blogs.create(
        {
           userId,
           tittle,
           description,
        })
    return res.status(200).json({message : "Saved !",data : blog})

}


//get
export const getBlogsController = async (req,res) => 
    {
        const data = await Blogs.find({});
        return res.status(201).json({message: "Succesful !",data : data})
    }

//get one by id 
export const getoneBlogConntroller = async (req,res) => 
    {
        const {id} = req.params;
        const _id = id
        const blog = await Blogs.findOne({_id})
        if(!blog)
            {
                return res.status(404).json({message:"Blog not found"})
            }
        return res.status(200).json({message:"success",blog})

    }

//update one
// export 