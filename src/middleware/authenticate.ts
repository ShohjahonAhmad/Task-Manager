import { RequestHandler } from "express";
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
dotenv.config();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;

const authenticate: RequestHandler = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if(!token){
        return res.status(401).json({error: "Unauthenticated"});
    }

    try {
        const user = jwt.verify(token, ACCESS_TOKEN_SECRET);
        req.user = user;
        next();
    } catch (err) {
        res.status(403).json({error: "Invalid or expired token"})
    }
}

export default authenticate