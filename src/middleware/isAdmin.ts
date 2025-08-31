import { RequestHandler } from "express";

const isAdmin: RequestHandler = (req, res, next) => {
    if(!req.user || req.user.role !== 'ADMIN'){
        return res.sendStatus(403);
    }

    next()
}

export default isAdmin;