import cron from 'node-cron';
import prisma from '../prisma.js';
import { Status } from '../../generated/prisma/index.js';
import sendEmail from '../utility/sendEmail.js';

cron.schedule("0 * * * *", async () => {
    console.log("Checking for the upcoming tasks");

    const upcomingTasks = await prisma.task.findMany({
        where: {
            status: {
                not: Status.COMPLETED
            },
            deadline: {
                gte: new Date(),
                lt: new Date(Date.now() + 1000 * 60 * 60)
            }
        },
        include: {
            author: {
                select: { 
                    email: true
                }
            }
        }
    })

    for(const task of upcomingTasks){
        if(task.author?.email){
            await sendEmail(task.author.email, task.title, task.deadline);
            console.log(`Reminder sent for task ${task.title}`)
        }
    }
})