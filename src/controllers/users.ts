import { RequestHandler } from "express";
import prisma from "../prisma.js";
import { Priority, Status } from "../../generated/prisma/index.js";

const allowedSortFields = ['name', 'email', 'createdAt', 'username'];

export const getUsers: RequestHandler = async (req, res) => {
    const sort = req.query.sort as string | undefined

    if (sort && !allowedSortFields.includes(sort)) {
        return res.status(400).json({ error: 'Invalid sort field' });
      }

    const users = await prisma.user.findMany({
        orderBy: sort 
        ? {
            [sort]: 'desc'
        }
        : undefined,
        omit: {
            password: true
        }
    });

    res.status(200).json({users});
}

export const getUser: RequestHandler = async (req, res, next) => {
    const userId = parseInt(req.params.id);
    const user = await prisma.user.findUnique({
        where: {id: userId},
        omit: {
            password: true
        }
    })

    if(!user){
        next(new Error('404'))
        return;
    }

    res.status(200).json({user});
}

export const updateUser: RequestHandler = async (req, res) => {
    const userId = req.user.id;

    const user = await prisma.user.update({
        where: {
            id: userId
        },
        data: req.body,
        omit: {
            password: true
        }
    })

    res.status(200).json({user})
}

export const deleteUser: RequestHandler = async (req, res) => {
    const userId = req.user.id;
    await prisma.user.delete({
        where: {
            id: userId
        }
    })

    res.sendStatus(204);
}

export const getTasks: RequestHandler = async (req, res) => {
    const userId = req.user.id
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
                userId,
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
                userId,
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