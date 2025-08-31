import prisma from "../prisma.js";
const logActivity = async ({ userId, taskId, action }) => {
    try {
        await prisma.activityLog.create({
            data: { userId, taskId, action }
        });
    }
    catch (err) {
        console.error("Failed to log activity: ", err);
    }
};
export default logActivity;
