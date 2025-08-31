import { ACTION } from "../../generated/prisma/index.js";
import prisma from "../prisma.js";

type activityLog = {
    userId: number,
    taskId: number,
    action: ACTION
}

const logActivity = async ({userId, taskId, action}: activityLog) => {
    try{
        await prisma.activityLog.create({
            data: {userId, taskId, action}
        })
    } catch (err){
        console.error("Failed to log activity: ", err)
    }
}

export default logActivity;
