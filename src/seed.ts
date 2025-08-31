import bcrypt from 'bcrypt'
import prisma from './prisma.js';

// const hashedPassword = await bcrypt.hash('12345678', 10);

// const user = await prisma.user.create({
//     data: {
//         username: "peaceful",
//         name: "Shohjahon Ahmedov",
//         email: "ahmshohjahon@gmail.com",
//         password: hashedPassword,
//         verified: true
//     }
// })

// console.log(user)

await prisma.user.deleteMany()