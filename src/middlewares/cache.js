import redisClient from "../../config/redis.client.js";

export const cache = (prefix)=>
{
    return async(req,res,next) =>
    {
        // const key = `${prefix}:${JSON.stringify(req.query)}`;
        const key = `${prefix}:${new URLSearchParams(req.query).toString()}`;
        //console.log("Key : ",key)

        const cachedData = await redisClient.get(key);

        if(cachedData)
        {
            return res.status(200).json(JSON.parse(cachedData));
        }
        res.locals.cachekey = key;
        next();
    }

}