import Paciente from "../models/Paciente.js"
import { randomBytes } from 'node:crypto'
import subirImagenCloudinary from "../helpers/uploadCloudinary.js"

const registrarPaciente = async (req,res)=>{
    try{
        //Paso 1
        const {emailPropietario}=req.body
        
        //Paso 2
        if (Object.values(req.body).includes("")) return res.status(404).json({msg:"Debes llenar todos los campos"})
        const emailExistente = await Paciente.findOne({emailPropietario})
        if(emailExistente) return res.status(400).json({msg:"El email ya se encuentra registrado"})
        const password = randomBytes(2).toString('hex').toUpperCase()
        
        //Paso 3

        const nuevoPaciente = new Paciente({
            ...req.body,
            passwordPropietario: await Paciente.prototype.encryptPassword("VET"+password),
            veterinario:req.veterinarioHeader._id
        })
        if(req.files?.imagen){
            
            const {secure_url,public_id} = await subirImagenCloudinary(req.files.imagen.tempFilePath)
            nuevoPaciente.avatarMascota=secure_url
            nuevoPaciente.avatarMascotaID= public_id
        
        }
        await nuevoPaciente.save()

        //Paso 4
        res.status(201).json({msg:"Registro exitoso"})
    }catch(error){
        res.status(500).json({msg:`Error en el servidor - ${error}`})
    }
}

export {
    registrarPaciente
}