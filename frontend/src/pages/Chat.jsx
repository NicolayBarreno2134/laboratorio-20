import { useState } from "react"



const Chat = () => {

    const [chat, setChat] = useState(true)
    const [nombreUsuario, setNombreUsuario] = useState("")
    const [mensajeBienvenida, setMensajeBienvenida] = useState("")

    const ingresarAlChat = (event) => {
        event.preventDefault()
        if (!nombreUsuario.trim()) return
        setMensajeBienvenida(`Bienvenido, ${nombreUsuario.trim()}`)
        setChat(false)
    }


    return (
        <>
            {
                chat
                    ? (
                        <div>
                            <form className="flex justify-center gap-5" onSubmit={ingresarAlChat}>
                                <input
                                    type="text"
                                    placeholder="Ingresa tu nombre de usuario"
                                    className="block w-1/2 rounded-md border border-gray-300 focus:border-purple-700 focus:outline-none focus:ring-1 focus:ring-purple-700 py-1 px-2 text-gray-500"
                                    value={nombreUsuario}
                                    onChange={(event) => setNombreUsuario(event.target.value)}
                                />
                                <button className="py-2 w-1/2 block text-center bg-gray-500 text-slate-300 border rounded-xl hover:scale-100 duration-300 hover:bg-gray-900 hover:text-white">Ingresar al chat</button>
                            </form>
                        </div>
                    )
                    : (
                        <div className="flex flex-col justify-center h-full ">
                            <div className="flex flex-col space-y-4 p-3 overflow-y-auto scrollbar-thumb-blue scrollbar-thumb-rounded scrollbar-track-blue-lighter scrollbar-w-2 scrolling-touch">
                                <div className="self-center bg-green-100 text-green-900 px-4 py-3 rounded-lg">
                                    {mensajeBienvenida}
                                </div>
                            </div>
                        </div>

                    )
            }
        </>
    )
}

export default Chat