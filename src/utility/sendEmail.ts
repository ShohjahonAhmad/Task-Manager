import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config()
import { transport } from './nodeTransporter.js';

const USER = process.env.USER

const sendEmail = async (to: string, title: string, deadline: Date) => {
    await transport.sendMail({
        from: `Task Manager <${USER}>`,
        to,
        subject: "Remainder: Upcoming Task Deadline",
        text: `Your Task "${title}" is due on ${deadline.toLocaleString()}. Please make sure to complete it`
    })
}

export default sendEmail