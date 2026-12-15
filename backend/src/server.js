//Requerir módulos
import express from "express"
import dotenv from "dotenv"

import routerVeterinarios from "./routers/veterinario_routes.js"
import routerPacientes from "./routers/paciente_routes.js"

import cors from 'cors';

// Inicializaciones
const app = express()

// Configuraciones
dotenv.config()



//Middlewares
app.use(express.json())
app.use(cors())




// Variables globales
console.log(process.env.PORT)
app.set("port", process.env.PORT || 5000)





// Rutas
app.get("/",(req,res)=>res.send("Bienvenido a la API de veterinarios"))
    
app.use("/api",routerVeterinarios)
app.use("/api",routerPacientes)




// Exportar la instancia de express por medio de app
export default app
