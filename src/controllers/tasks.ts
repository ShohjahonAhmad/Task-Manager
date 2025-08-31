import { RequestHandler } from "express";
import prisma from "../prisma.js";
import { Prisma } from "../../generated/prisma/index.js";
import { Priority, Status } from "../../generated/prisma/index.js";
import logActivity from "../utility/logActivity.js";
import { ACTION } from "../../generated/prisma/index.js";
import sendEmail from "../utility/sendEmail.js";

const allowedSortFields = ['title', 'description', 'createdAt', 'updatedAt', 'deadline']

export const getTasks: RequestHandler = async (req, res) => {
    const sort = req.query.sort as string | undefined;
    const order = req.query.order === 'asc' ? 'asc' : 'desc';

    if(sort && !allowedSortFields.includes(sort)){
        return res.status(400).json({error: "Invalid sort field"})
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    if(page < 1 || limit < 1 || limit > 100){
        return res.status(400).json({error: "Invalid page or limit field"})
    }

    const skip = (page - 1) * limit

    const statusParam = req.query.status as string | undefined;
    const priorityParam = req.query.priority as string | undefined;
    const search = req.query.search as string | undefined;

    // Validate and cast enums
    const status = statusParam && Object.values(Status).includes(statusParam.toUpperCase() as Status)
        ? statusParam.toUpperCase() as Status
        : undefined;

    const priority = priorityParam && Object.values(Priority).includes(priorityParam.toUpperCase() as Priority)
        ? priorityParam.toUpperCase() as Priority
        : undefined;
    const [tasks, totalCount] = await Promise.all([
        prisma.task.findMany({
            where: {
                ...(status && {status}),
                ...(priority && {priority}),
                ...(search && {
                    OR: [
                        {title: {contains: search, mode: "insensitive"}},
                        {description: {contains: search, mode: "insensitive"}},
                    ]
                })
            },
            skip,
            take: limit,
            orderBy: sort ? { [sort]: order} : undefined,
            include: {
                tags: {
                    omit: {
                        id: true
                    }
                }
            }
        }),
        prisma.task.count({
            where: {
                ...(status && {status}),
                ...(priority && {priority}),
                ...(search && {
                    OR: [
                        {title: {contains: search, mode: "insensitive"}},
                        {description: {contains: search, mode: "insensitive"}},
                    ]
                })
            },
        })
    ])

    const totalPages = Math.ceil(totalCount / limit);
    

    const metaData = {
        sort,
        order,
        skip,
        limit,
        status,
        priority,
        search,
        totalPages,
        totalCount,
    }

    res.json({tasks, metaData});
}

export const createTask: RequestHandler = async (req, res) => {
    const userId = req.user.id;
    const {tags = [], ...taskData} = req.body;

    const tagRelations = tags.map((tag:string) => ({
        where: {name: tag},
        create: {name: tag}
    }))


    const task = await prisma.task.create({
        data: {
            ...taskData,
            userId,
            tags: {
                connectOrCreate: tagRelations
            }
        },
        include: {
            tags: {
                select: {
                    name: true
                }
            },
            author: {
                omit: {
                    password: true
                }
            }
        }
    })

    if(task?.author?.email && task.deadline && task.status !== Status.COMPLETED){
        await sendEmail(task.author.email, task.title, task.deadline);
    }

    await logActivity({userId, taskId: task.id, action: ACTION.CREATE})
    console.log(`User ID ${userId} created task ID ${task.id} `)
    
    res.status(201).json({
        task: {
          id: task.id,
          title: task.title,
          description: task.description,
          deadline: task.deadline,
          status: task.status,
          priority: task.priority,
          tags: task.tags.map(tag => tag.name)
        }
      });
}

export const getTask: RequestHandler = async (req, res, next) => {
    const taskId = parseInt(req.params.id);
    const userId = req.user.id;
    const task = await prisma.task.findFirst({
        where: {
            id: taskId,
            userId
        },
        include: {
            tags: true
        }
    })

    if(!task){
        return next(new Error("404"));
    }

    res.json({task})
}

export const updateTask: RequestHandler = async (req, res) => {
    const taskId = parseInt(req.params.id);
    const userId = req.user.id;
    const {tags = [], ...restTask} = req.body
    const tagRelations = tags.map((tag: string) => ({
        where: {name: tag},
        create: {name: tag}
    }))
    const task = await prisma.task.update({
        where: {
            id: taskId,
            userId
        }, 
        data: {
            ...restTask,
            tags:{
                set: [],
                connectOrCreate: tagRelations
            }
        },
        include: {
            tags: true
        }
    })

    await logActivity({userId, taskId, action: ACTION.UPDATE})
    console.log(`User ID ${userId} updated task ID ${taskId} `)
    res.json({task})
}

export const deleteTask: RequestHandler = async (req, res) => {
    const taskId = parseInt(req.params.id);
    const userId = req.user.id;
    await prisma.task.delete({
        where: {
            id: taskId,
            userId
        }
    })

    await logActivity({userId, taskId, action: ACTION.DELETE})
    console.log(`User ID ${userId} deleted task ID ${taskId} `)
    res.sendStatus(204)
}

export const getTaskHistory: RequestHandler = async (req, res, next) => {
    const taskId = parseInt(req.params.id);

    const userId = req.user.id;

    const task = await prisma.task.findUnique({
        where: {
            id: taskId
        }
    })

    if(!task){
        return next(new Error('404'));
    }

    if(task.userId !== userId && req.user.role !== "ADMIN"){
        return res.status(403).json({error: "Unauthorized"})
    }

    const logs = await prisma.activityLog.findMany({
        where: {
            taskId
        },
        orderBy: {timestamp: 'desc'},
        include: {
            user: {
                select: {
                    username: true
                }
            },
            task: {
                select: {
                    title: true
                }
            }
        }
    })

    res.json({logs})
}
