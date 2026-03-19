import axios from "axios"
const baseUrl = import.meta.env.VITE_BASE_API_URL || "http://localhost:8080/api/v1"
const HttpInterceptor = axios.create({
 baseURL : baseUrl,
    withCredentials : true,
    timeout : 10000  
})
export default HttpInterceptor