import { RequestHandler } from "express";
import prisma from "../prisma.js";
import { ACTION } from "../../generated/prisma/index.js";

export const getActivityLogs: RequestHandler = async (req, res) => {
    const taskIdParam = req.query.taskId;
    const taskId = parseInt(taskIdParam as string);

    if(taskIdParam && isNaN(taskId)){
        return res.status(400).json({error: "Invalid taskId"})
    }

    const userId = req.user.id
    const order = req.query.order === 'asc' ? 'asc' : "desc"

    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10

    if(page < 1 || limit < 1 || limit > 100){
        return res.status(400).json({error: "Invalid page or limit field"})
    }
    const skip = (page - 1) * limit;

    const actionParam = req.query.action as ACTION | undefined

    if(actionParam && !Object.values(ACTION).includes(actionParam)){
        return res.status(400).json({error: "Invalid action field"})
    }

    const activityLogs = await prisma.activityLog.findMany({
        where:{
            userId,
            ...(taskId && {taskId}),
            ...(actionParam && {
                action: actionParam
            })
        },
        skip,
        take: limit,
        orderBy: {
            timestamp: order
        },
        include: {
            task: {
                select: {
                    title: true,
                    status: true
                }
            }
        }
    })

    const totalCount = await prisma.activityLog.count({
        where: {userId, ...(actionParam && {
            action: actionParam
        })}
    })

    const totalPage = Math.ceil(totalCount / limit);

    const metaData = {
        page,
        limit,
        order,
        totalPage,
        totalCount,
    }

    res.json({activityLogs, metaData})
}

export const adminViewActivityLogs: RequestHandler = async (req, res) => {
    //'12', '', 'mk', '0'
    const userIdParam = req.query.userId;
    const userId = parseInt(userIdParam as string)

    if(userIdParam && isNaN(userId)){
        return res.status(400).json({error: "Invalid userId"})
    }
    const taskIdParam = req.query.taskId;
    const taskId = parseInt(taskIdParam as string);

    if(taskIdParam && isNaN(taskId)){
        return res.status(400).json({error: "Invalid taskId"})
    }

    const order = req.query.order === 'asc' ? 'asc' : "desc"

    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10

    if(page < 1 || limit < 1 || limit > 100){
        return res.status(400).json({error: "Invalid page or limit field"})
    }
    const skip = (page - 1) * limit;

    const actionParam = req.query.action as ACTION | undefined

    if(actionParam && !Object.values(ACTION).includes(actionParam)){
        return res.status(400).json({error: "Invalid action field"})
    }

    const activityLogs = await prisma.activityLog.findMany({
        where:{
            ...(userId && {userId}),
            ...(taskId && {taskId}),
            ...(actionParam && {
                action: actionParam
            })
        },
        skip,
        take: limit,
        orderBy: {
            timestamp: order
        },
        include: {
            task: {
                select: {
                    title: true,
                    status: true
                }
            },
            user: {
                select: {
                    username: true,
                    email: true
                }
            }
        }
    })

    const totalCount = await prisma.activityLog.count({
        where:{
            ...(userId && {userId}),
            ...(taskId && {taskId}),
            ...(actionParam && {
                action: actionParam
            })
        }
    })

    const totalPage = Math.ceil(totalCount / limit);

    const metaData = {
        page,
        limit,
        order,
        totalPage,
        totalCount,
    }

    res.json({activityLogs, metaData})
}