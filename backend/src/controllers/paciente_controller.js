import Paciente from "../models/Paciente.js"
import { randomBytes } from 'node:crypto'
import subirImagenCloudinary from "../helpers/uploadCloudinary.js"
import { sendMailToOwner, sendMailToRecoveryPassword } from "../helpers/sendMailPaciente.js"
import { crearTokenJWT } from "../middlewares/JWTPaciente.js"


const registrarPaciente = async (req,res)=>{
    try{
        //Paso 1
        const {emailPropietario}=req.body
        
        //Paso 2
        if (Object.values(req.body).includes("")) return res.status(404).json({msg:"Debes llenar todos los campos"})
        const emailExistente = await Paciente.findOne({emailPropietario})
        if(emailExistente) return res.status(400).json({msg:"El email ya se encuentra registrado"})
        const password = randomBytes(2).toString('hex').toUpperCase()
        const passwordPropietario = "VET" + password
        
        //Paso 3

        const nuevoPaciente = new Paciente(req.body)
        nuevoPaciente.passwordPropietario = await nuevoPaciente.encryptPassword(passwordPropietario)
        nuevoPaciente.veterinario = req.veterinarioHeader._id

        if(req.files?.imagen){
            
            const {secure_url,public_id} = await subirImagenCloudinary(req.files.imagen.tempFilePath)
            nuevoPaciente.avatarMascota=secure_url
            nuevoPaciente.avatarMascotaID= public_id
        
        }
        await nuevoPaciente.save()
        await sendMailToOwner(emailPropietario, passwordPropietario)

        //Paso 4
        res.status(201).json({msg:"Paciente registrado. Revisa tu correo electrónico para conocer tus credenciales"})
    }catch(error){
        res.status(500).json({msg:`Error en el servidor - ${error}`})
    }
}

const loginPaciente = async (req, res) => {
    try {
        const { emailPropietario, password } = req.body

        if (!emailPropietario || !password) {
            return res.status(400).json({ msg: "Debes ingresar el correo y la contraseña" })
        }

        const pacienteBDD = await Paciente.findOne({ emailPropietario })
        if (!pacienteBDD) {
            return res.status(404).json({ msg: "El paciente no se encuentra registrado" })
        }

        const passwordValido = await pacienteBDD.matchPassword(password)
        if (!passwordValido) {
            return res.status(401).json({ msg: "La contraseña no es correcta" })
        }

        const token = crearTokenJWT(pacienteBDD._id, pacienteBDD.rol)

        return res.status(200).json({
            msg: "Bienvenido",
            token,
            rol: pacienteBDD.rol,
            nombrePropietario: pacienteBDD.nombrePropietario,
            nombreMascota: pacienteBDD.nombreMascota,
            _id: pacienteBDD._id
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: `Error en el servidor - ${error.message}` })
    }
}


const chatbot = async (req,res)=>{
        try{
            const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`

    const response = await fetch(url,
        {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.API_TOKEN}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messages: [
            {
                role: "system",
                content: "Eres un asistente amable y experto en programación."
            },
            {
                role: "user",
                content: req.body.prompt
            }
            ]
        })
        }
    )

    const data = await response.json()
    res.status(200).json({respuesta: data.result.response})
        } catch (error) {
            console.log(error)
        }
    
}




const generate = async (req,res)=>{
        try {
            const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`
    const response = await fetch(url,
        {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.API_TOKEN}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            prompt: req.body.prompt
        }),
        }
    )
    // Convertir en formato JSON
    const result = await response.json()
    // ABF63HRT3HB2
    const imageBase64 = result.result.image
    // 010101010101 - ABF63HRT3HB2
    const imageBuffer = Buffer.from(imageBase64, "base64")

    res.set("Content-Type", "image/jpeg")
    // 😎
    res.send(imageBuffer)
        } catch (error) {
                res.status(500).json({respuesta: data.result.response})
        }
    }

const confirmarMail = async (req, res) => {
    try {
        // Paso 1 
        const { token } = req.params
        // Paso 2
        const veterinarioBDD = await Veterinario.findOne({ token })
        if (!veterinarioBDD) return res.status(404).json({ msg: "Token inválido o cuenta ya confirmada" })
        // Paso 3
        veterinarioBDD.token = null
        veterinarioBDD.confirmEmail = true
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({ msg: "Cuenta confirmada, ya puedes iniciar sesión" })

    } catch (error) {
    console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const recuperarPassword = async (req, res) => {

    try {
        // Paso 1
        const { email } = req.body
        // Paso 2
        if (!email) return res.status(400).json({ msg: "Debes ingresar un correo electrónico" })
        const veterinarioBDD = await Veterinario.findOne({ email })
        if (!veterinarioBDD) return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        // Paso 3
        const token = veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email, token)
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({ msg: "Revisa tu correo electrónico para reestablecer tu cuenta" })
        
    } catch (error) {
    console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}



const comprobarTokenPasword = async (req,res)=>{
    try {
        // Paso 1
        const {token} = req.params
        // Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg:"Lo sentimos, no se puede validar la cuenta"})
        // Paso 3

        // Paso 4
        res.status(200).json({msg:"Token confirmado, ya puedes crear tu nuevo password"}) 
    
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}



const crearNuevoPassword = async (req,res)=>{

    try {
        // Paso 1
        const{password,confirmpassword} = req.body
        const { token } = req.params
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(404).json({msg:"Debes llenar todos los campos"})
        if(password !== confirmpassword) return res.status(404).json({msg:"Los passwords no coinciden"})
        const veterinarioBDD = await Veterinario.findOne({token})
        if(!veterinarioBDD) return res.status(404).json({msg:"No se puede validar la cuenta"})
        // Paso 3
        veterinarioBDD.token = null
        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password)
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({msg:"Felicitaciones, ya puedes iniciar sesión con tu nuevo password"}) 

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


export {
    registrarPaciente,
    loginPaciente,
    chatbot,
    generate,
    recuperarPassword,
    comprobarTokenPasword,
    crearNuevoPassword,
    confirmarMail
}
