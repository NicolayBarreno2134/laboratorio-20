import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config()


const transporter = nodemailer.createTransport({
    service: "gmail",
    host: process.env.HOST_MAILTRAP,
    port: process.env.PORT_MAILTRAP,
    auth: {
    user: process.env.USER_MAILTRAP,
    pass: process.env.PASS_MAILTRAP,
    },
})


const sendMail = async (to, subject, html) => {
    const info = await transporter.sendMail({
        from: `"SMARTVET" <${process.env.USER_MAILTRAP}>`,
        to,
        subject,
        html,
    })
    console.log("✅ Email enviado:", info.messageId)
    return info
}

export default sendMail
