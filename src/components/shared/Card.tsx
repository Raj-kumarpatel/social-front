import type { FC, ReactElement, ReactNode } from "react";

interface CardInterface {
    children?:ReactNode
    title?:ReactNode 
    footer?:ReactElement
    key? : string | number
    noPadding?:boolean
    divider?:boolean
}

const Card:FC<CardInterface>= ({ divider=false, noPadding=false, key=0, children, title, footer }) => {
  return (
    <div key={key} className={`shadow-lg border-gray-100 ${noPadding ? "" : " px-6 py-4"} rounded-lg space-y-2 w-full`}>
      {title && <h1 className="font-semibold capitalize">{title}</h1>}

     {
      divider ? <hr className="border-gray-100 -mx-6 " /> :""
     }
      {children && <div className="text-gray-500">{children}</div>}

      {footer && <div className="mt-4 ">{footer}</div>}
    </div>
  );
};

export default Card;

