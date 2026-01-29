import User from "../models/Users.js";
import Blogs from "../models/blogs.js"

export const  DashboardStatController = async(req,res) => 
    {
        const totalusers = await User.countDocuments();
        const totalblogs = await Blogs.countDocuments();
        const totalactiveUsers = await User.countDocuments({status:"1"})


        const latestUser = await User.find({})
        .select("-password")
        .sort({createdAt : -1})
        .limit(5)

        const latestBlog = await Blogs.find({})
            .sort({createdAt:-1})
            .limit(5)
        
        const BlogsBycategories = await Blogs.aggregate(
            [
                {$group : 
                    {
                        _id: "$category",
                        count : {$sum : 1}
                    }
                }
            ])
        

        return res.status(200).json({Message :  "State Deliver Succesfully !", success :true, stats : 
            {
                totalusers,totalactiveUsers,totalblogs,latestUser,latestBlog,BlogsBycategories
            }
        }
    )}