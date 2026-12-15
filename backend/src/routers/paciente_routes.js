import {Router} from 'express'
import { registrarPaciente } from '../controllers/paciente_controller.js'

const router = Router()

router.post("/registrar",registrarPaciente)


export default router