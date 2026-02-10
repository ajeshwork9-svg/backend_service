import dotenv from "dotenv";
dotenv.config();
import {createClient} from "redis";

console.log("REDIS_URL:", process.env.REDIS_URL);

const redisClient = createClient({
    url : process.env.REDIS_URL
});

redisClient.on("error",(err)=>{
    console.log("err : ", err)
})


export const connectRedis = async ()=>{
    try{
        await redisClient.connect()
        await redisClient.ping(
            console.log("Reddis is connected")
        )
    }catch(err){
        console.error("Error : ",err)
    }
}

export default redisClient;