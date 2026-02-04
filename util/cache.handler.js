import redisClient from "../config/redis.client.js";

export const clearCache = async (data)=>{
    let cursor = "0";
    do {
        const reply = await redisClient.scan(cursor, {
            MATCH: `${data}:*`,
            COUNT: 100
        });
        cursor = reply.cursor;
        if (reply.keys.length) {
            await redisClient.del(...reply.keys)
        }
    } while (cursor !== "0");
}