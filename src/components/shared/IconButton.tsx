
import type { FC } from 'react'
import 'remixicon/fonts/remixicon.css'

const IconButtonModel = {
    primary: "bg-blue-50 p-1 text-blue-500 hover:bg-blue-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    secondary: "bg-indigo-50 p-1 text-indigo-500 hover:bg-indigo-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    danger: "bg-rose-50 p-1 text-rose-500 hover:bg-rose-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    warning: "bg-amber-50 p-1 text-amber-500 hover:bg-amber-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    dark: "bg-zinc-50 p-1 text-zinc-500 hover:bg-zinc-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    success: "bg-green-50 p-1 text-green-500 hover:bg-green-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center",
    info: "bg-cyan-50 p-1 text-cyan-500 hover:bg-cyan-500 hover:text-white rounded font-medium w-8 h-8 flex items-center justify-center"
}

interface IconButtonInterface {
    type?: "primary" | "secondary" | "danger" | "warning" | "dark" | "success" | "info"
    onClick?: ()=>void
    icon: string

}

const IconButton:FC<IconButtonInterface> = ({ type="primary", onClick, icon})=>{
    return (
        <button className={`${IconButtonModel[type]} hover:cursor-pointer`} onClick={onClick}>
            <i className={`ri-${icon} text-base`}></i>
        </button>
    )
}

export default IconButton