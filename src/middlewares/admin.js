import User from "../models/Users.js"
export const Admin = async(req,res,next) => 
    { try{
        const id = req.user.id
        const user = await User.findById(id)
        //console.log(req.user)
        if (user.role !== "admin")
        {
            return res.status(404).json({message : "This Route is only for admin.",status : false})
        }
        next()
    }catch(err) {
          return res.status(500).json({message : err.message, success:false})
    }
}