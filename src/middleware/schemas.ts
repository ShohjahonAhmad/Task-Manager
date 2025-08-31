import z, { string } from 'zod';
import { Priority, Role, Status } from '../../generated/prisma/index.js';

const UserLazy: z.ZodLazy<any> = z.lazy(() => UserSchema);
const TaskLazy: z.ZodLazy<any> = z.lazy(() => TaskSchema);
const TagLazy: z.ZodLazy<any> = z.lazy(()=> TagSchema);

export const UserSchema = z.object({
    id: z.number().int().nonnegative().optional(),
    name: z.string().min(2, "Name should be at least length of 2"),
    username: z.string().min(3, "Username should be at least length of 3").max(30, "Username can be at most length of 30"),
    email: z.email("Invalid email format"),
    password: z.string(),
    verified: z.boolean().optional(),
    verifyToken: z.string().optional(),
    tokenExpiry: z.date().optional(),
    createdAt: z.date().optional(),
    role: z.enum(Role).optional(),
    tasks: z.array(TaskLazy).optional()
})

export const CreateUser = UserSchema.pick({
    name: true,
    username: true,
    email: true,
    password: true
}).extend({password: z.string().min(8, "Password must be at least 8 characters")}).strict();

export const UpdateUser = UserSchema.partial({
    name: true,
    username: true,
    email: true,
    password: true,
}).strict();

export const Login = UserSchema.pick({
    username: true,
    password: true,
}).strict();

export const ResendEmail = UserSchema.pick({
    username: true
}).strict();

export const TaskSchema = z.object({
    id: z.number().int().nonnegative().optional(),
    userId: z.number().int().nonnegative().optional(),
    title: z.string().min(3, "Length of the title should be at least 3 character long").max(50, "Length of the title can be at most 50 characters long"),
    description: z.string(),
    deadline: z.coerce.date(),
    priority: z.enum(Priority).optional(),
    status: z.enum(Status).optional(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
    author: UserLazy.optional(),
    tags: z.array(z.string()).optional()
})

export const CreateTask = TaskSchema.pick({
    title: true,
    description: true,
    deadline: true,
    priority: true,
    status: true,
    tags: true
}).strict();

export const UpdateTask = TaskSchema.partial({
    title: true,
    description: true,
    deadline: true,
    priority: true,
    status: true,
    tags: true
}).strict();

export const TagSchema = z.object({
    id: z.number().int().nonnegative().optional(),
    name: z.string().min(3, "Tag must be at least 3 characters long"),
    tasks: z.array(TaskLazy).optional()
})

export const TaskQuerySchema = z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
    sort: z.enum(['createdAt', 'title', 'description', 'deadline', 'priority']).optional(),
    order: z.enum(['asc', 'desc']).optional(),
    priority: z.enum(Priority).optional(),
    status: z.enum(Status).optional(),
    search: z.string().optional()
})