import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const subirImagenCloudinary = async (filePath, folder = "Pacientes") => {
    try {
        const { secure_url, public_id } =
            await cloudinary.uploader.upload(filePath, {
                folder,
                resource_type: "auto"
            });

        console.log(secure_url);

        // Eliminar archivo local después de subirlo
        // await fs.promises.unlink(filePath);

        return { secure_url, public_id };

    } catch (error) {
        console.log(error);
        
        console.error("Error al subir imagen:", error.message);
        console.error("Detalles:", error.http_code);
        throw error;
    }
};

export default subirImagenCloudinary;