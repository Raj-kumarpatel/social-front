
import 'animate.css';
import type { FC } from 'react';

interface ModalInterface {
    children?:string 
    title?:string 
    open?:boolean 
    onClose?:()=>void
}
const Modal:FC<ModalInterface> = ({ children="your content goes here.." ,onClose, open = true,title="Modal title" }) => {
  return (
    <>
      {open && (
        <div className=" animate__animated animate__fadeIn fixed inset-0 h-screen z-10 bg-slate-800 flex justify-between items-center w-full">
          <div className="animate__animated animate__bounceIn mx-auto bg-slate-200 relative z-10 border border-none rounded-lg px-4 py-2 text-black space-y-2 min-w-[300px]">
            <h1 className="font-semibold">{title}</h1>
            <p className="text-gray-500">{children}</p>
            <button
              className="absolute top-3 right-3 cursor-pointer"
              onClick={onClose}
            >
              <i className="ri-close-circle-fill"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Modal;
