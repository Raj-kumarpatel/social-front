import type { FC } from 'react';
import 'remixicon/fonts/remixicon.css';
const SmallBgModel = {
  primary:
    'bg-gradient-to-r from-blue-500 to-indigo-500 hover:bg-indigo-600 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  secondary:
    'bg-gradient-to-r from-indigo-500 to-indigo-600 hover:bg-blue-600 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  success:
    'bg-gradient-to-r from-green-500 to-green-400 hover:bg-green-700 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  info:
    'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:bg-yellow-400 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  danger:
    'bg-gradient-to-r from-red-500 to-red-600 hover:bg-rose-800 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  dark:
    'bg-gradient-to-r from-slate-500 to-slate-600 hover:bg-slate-700 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
  warning:
    'bg-gradient-to-r from-cyan-500 to-cyan-600 hover:bg-cyan-700 hover:bg-none rounded-lg text-white font-medium hover:cursor-pointer w-full',
};


const length = {
  sm: 'text-xs px-2 py-1 rounded-md',
  md: 'text-sm px-3 py-1.5 rounded-lg',
  lg: 'text-base px-5 py-2 rounded-xl',
};

interface SmallButtonInterface {
  children?: string;
  icon?: string;
  type?: 'primary' | 'secondary' | 'info' | 'success' | 'danger' | 'dark' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  loading?: boolean;
}

const SmallButton: FC<SmallButtonInterface> = ({
  children = 'submit',
  onClick,
  icon,
  size = 'sm',
  type = 'primary',
  loading = false,
}) => {
  if (loading)
    return (
      <button disabled className="text-gray-400">
        <i className="fa fa-spinner fa-spin mr-2"></i>
         Processing....
      </button>
    );
  return (
    <button className={`${SmallBgModel[type]} ${length[size]}`} onClick={onClick}>
      {icon && <i className={`ri-${icon} mr-1`}></i>}

      {children}
    </button>
  );
};

export default SmallButton;
