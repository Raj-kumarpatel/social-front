
import { Link, useNavigate } from "react-router-dom"
import Button from "./shared/Button"
import Card from "./shared/Card"
import Input from "./shared/Input"
import Form, { type FormDataType } from "./shared/Form"
import HttpInterceptor from "../lib/HttpInterceptor"
import { toast } from "react-toastify"
import CatchError from "../lib/CatchError"

const Login = () => {
    const navigate = useNavigate()
  const handleLogin = async (formValue :FormDataType) =>{
    try {
        const { data } = await HttpInterceptor.post("/auth/login" , formValue)
        toast.success(data.message, {position: "top-center"})
        navigate("/app")
    } catch (error) {
      CatchError(error, "top-center")
    }
    
  }
  return (
    <div className="bg-gray-100 flex items-center justify-center h-screen">
      <div className="lg:w-6/12 bg-white animate__animated animate__fadeIn ">
        <Card  noPadding>
          <div className="grid lg:grid-cols-2 ">
            <div className="p-8 space-y-6">
              <div className="flex flex-col items-center justify-center">
                <h1 className="text-xl font-bold text-black">LOGIN</h1>
                <p className="text-gray-500">Start your first chat now !</p>
              </div>
              <Form className="space-y-6" onValue={handleLogin}>

                <Input 
                  name="email"
                  placeholder="Email id"
                />

                <Input 
                  type="password"
                  name="password"
                  placeholder="Password"
                />

                <Button type="danger" icon="arrow-right-up-line" size="lg">Login</Button>
              </Form>
              <div className="flex gap-2">
                <p>Don't have an account ?</p>
                <Link to="/signup" className="text-green-400 font-medium hover:underline">Sign up</Link>
              </div>
            </div>
            <div className=" lg:block hidden h-[500px] bg-linear-to-t from-sky-500 to-indigo-500 flex items-center justify-center rounded-r-lg">
                <img src="/Images/login.svg" alt="auth" className=" lg:block hidden w-full object-cover animate__animated animate__slideInUp animate__faster" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Login