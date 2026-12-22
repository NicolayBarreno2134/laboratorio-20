import {Router} from 'express'
import { registrarPaciente, loginPaciente, chatbot,generate, recuperarPassword,comprobarTokenPasword,crearNuevoPassword,confirmarMail} from '../controllers/paciente_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()


router.post("/chat",chatbot)
router.post("/generate",generate)
router.post("/paciente/registro",verificarTokenJWT,registrarPaciente)
router.post("/paciente/login",loginPaciente)
router.get('/confirmar/:token',confirmarMail)
router.post('/recuperarpassword',recuperarPassword)
router.get('/recuperarpassword/:token',comprobarTokenPasword)
router.post('/nuevopassword/:token',crearNuevoPassword)

export default router