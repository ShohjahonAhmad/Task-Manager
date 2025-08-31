import { Router } from "express";
import * as usersController from '../controllers/users.js';
import * as validation from '../middleware/validation.js';
import isAdmin from "../middleware/isAdmin.js";

const router = Router();

router.get('/', isAdmin, usersController.getUsers);
router.get('/tasks', usersController.getTasks);
router.get('/:id', isAdmin, validation.validateParamId, usersController.getUser);
router.patch('/', validation.UpdateUser, usersController.updateUser);
router.delete('/', usersController.deleteUser);


export default router;