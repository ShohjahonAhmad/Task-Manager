import { Router } from "express";
import * as tasksController from '../controllers/tasks.js';
import * as validation from '../middleware/validation.js'
import isAdmin from "../middleware/isAdmin.js";


const router = Router();

router.get('/', isAdmin, tasksController.getTasks);
router.post('/', validation.CreateTask, tasksController.createTask);
router.get('/:id', validation.validateParamId, tasksController.getTask);
router.patch('/:id', validation.validateParamId, validation.UpdateTask, tasksController.updateTask);
router.delete('/:id', validation.validateParamId, tasksController.deleteTask);
router.get('/:id/history', validation.validateParamId, tasksController.getTaskHistory);

export default router;