import express from 'express'
import usersRouter from './routes/users.js'
import tasksRouter from './routes/tasks.js'
import authRouter from './routes/auth.js'
import testEmailRouter from './routes/testEmail.js'
import activityLogRouter from './routes/activityLog.js'
import errorHandler from './middleware/errors.js'
import authenticate from './middleware/authenticate.js'
import cookieParser from 'cookie-parser';
import notFoundHandler from './middleware/notFound.js'
import './cron/remindTask.js'

const app = express();
app.use(express.json());
app.use(cookieParser())
const port = 8080;


//Public routes
app.get('/', (req, res) => {
    res.send("Hello World")
})
app.use('/auth', authRouter);
app.use('/test-email', testEmailRouter)

app.use(authenticate)

//Protected routes
app.use('/activity-log', activityLogRouter)
app.use('/tasks', tasksRouter)
app.use('/users', usersRouter)

//Error and 404 handler
app.use(errorHandler)
app.use(notFoundHandler)

app.listen(port, () => {
    console.log(`Listening on port http://localhost:${port}`)
})