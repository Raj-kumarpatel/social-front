import { useContext, useEffect } from "react"
import Context from "../Context"
import HttpInterceptor from "../lib/HttpInterceptor"
import { Navigate, Outlet } from "react-router-dom"
import { Skeleton } from "antd"

const AuthGuard = () =>{
     const { user,setUser} = useContext(Context)
     
     const getUser = async ()=>{
        try {
            const {data} = await HttpInterceptor.get("/auth/user")
            setUser(data)
        } catch (error) {
            setUser(false)
        }
     }
     useEffect(()=>{
       getUser()
     } , [])

     if(user===null){
        return <Skeleton active/>
     }
     if(user===false){
        return <Navigate to="/login" />
     }
     return <Outlet/>
}
export default AuthGuard