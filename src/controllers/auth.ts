import { RequestHandler } from "express";
import nodemailer from 'nodemailer';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import dotenv from 'dotenv';
import prisma from "../prisma.js";
import jwt from 'jsonwebtoken'
import { Role } from "../../generated/prisma/index.js";
import { transport } from "../utility/nodeTransporter.js";

dotenv.config();

const USER = process.env.USER;
const PASSWORD = process.env.PASSWORD;

const BASE_URL = process.env.BASE_URL;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET!;
const saltRounds = 10;

interface payload {
    id: number, role: Role
}


export const register: RequestHandler = async (req, res) => {
    const existing = await prisma.user.findFirst({
        where: {
            email: req.body.email
        }
    })

    console.log("hit")

    if (existing) {
        return res.status(409).json({ error: "Email already in use" })
    }

    const hashedPassword = await bcrypt.hash(req.body.password, saltRounds);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 1000 * 60 * 60 * 24) //24 hours

    await sendEmail(req.body.email, verifyToken);

    const user = await prisma.user.create({
        data: {
            ...req.body,
            password: hashedPassword,
            verifyToken,
            tokenExpiry
        }, omit: {
            password: true,
            verifyToken: true,
            tokenExpiry: true
        }
    })

    res.status(201).json({ user })
}

const sendEmail = async (email: string, token: string) => {
    const verifyUrl = `${BASE_URL}/auth/verify-email?token=${token}`;

    const options = {
        from: `Task Manager <${USER}>`,
        to: email,
        subject: "Please verify your email",
        text: `Click the link to verify your email: ${verifyUrl}`
    };

    try {
        const info = await transport.sendMail(options);
        console.log("Email sent: ", info.response);
    } catch (err) {
        console.error("Error sending email:", err);
        throw new Error("email error")
    }
}

const accessTokenGenerator = (id: number, role: Role):string => {
    const token = jwt.sign({id, role}, ACCESS_TOKEN_SECRET, {
        expiresIn: '15m'
    })

    return token
}

const refreshTokenGenerator = (id: number, role: Role):string => {
    const token = jwt.sign({id, role}, REFRESH_TOKEN_SECRET, {
        expiresIn: '1d'
    })

    return token
}

export const login: RequestHandler = async (req, res) => {
    const { username, password } = req.body;
    const user = await prisma.user.findUnique({
        where: {
            username
        }
    })

    if(!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({error: "Invalid Credentials"})
    }

    const accessToken = accessTokenGenerator(user.id, user.role);
    const refreshToken = refreshTokenGenerator(user.id, user.role);

    res.cookie('jwt', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24 
    })

    res.status(200).json({accessToken})
}

export const refreshToken: RequestHandler = (req, res, next) => {
    const token = req.cookies.jwt;
    if(!token){
        return res.status(401).json({error: "No refresh token. Please log in"})
    }

    try{
        const user = jwt.verify(token, REFRESH_TOKEN_SECRET) as payload;
        const accessToken = accessTokenGenerator(user.id, user.role);
        res.json({accessToken});
    } catch(err) {
        return res.status(403).json({error: "Invalid or expired token. Please log in"})
    }
}

export const logout: RequestHandler = async (req, res) => {
    res.clearCookie('jwt', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    });
    res.status(200).json({message: "Logged out"})
}

export const verifyEmail: RequestHandler = async (req, res) => {
    const token = req.query.token as string;

    if (!token) {
        return res.status(400).json({ error: "Token is required" })
    }

    const user = await prisma.user.findFirst({
        where: {
            verifyToken: token,
            tokenExpiry: {
                gte: new Date()
            }
        }
    })

    if (!user) {
        return res.status(400).json({ error: "Invalid or expired token" });
    }

    await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            verified: true,
            verifyToken: null,
            tokenExpiry: null,
        }
    })

    res.status(200).json({ message: "Email verified successfully" })
}

export const resendEmail: RequestHandler = async (req, res) => {
    const {username} = req.body;

    const user = await prisma.user.findUnique({
        where: {
            username
        }
    })

    if(!user || user.verified){
        return res.status(202).json({message: "If user exists and isn't verified, email is sent"})
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 1000 * 60 * 60 * 24);

    await prisma.user.update({
        where: {id: user.id},
        data: {
            tokenExpiry: expiry,
            verifyToken: token
        }
    })

    await sendEmail(user.email, token);

    res.status(200).json({message: "If user exists and isn't verified, email is sent"})
}
