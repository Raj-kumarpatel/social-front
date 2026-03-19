import type { FC } from 'react';
import 'remixicon/fonts/remixicon.css';
const BgModel = {
  primary:
    'bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 hover:bg-indigo-600 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  secondary:
    'bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-2 hover:bg-blue-600 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  success:
    'bg-gradient-to-r from-green-500 to-green-400 px-4 py-2 hover:bg-green-700 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  info: 'bg-gradient-to-r from-yellow-500 to-yellow-600 px-4 py-2 hover:bg-yellow-400 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  danger:
    'bg-gradient-to-r from-red-500 to-red-600 px-4 py-2 hover:bg-rose-800 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  dark: 'bg-gradient-to-r from-slate-500 to-slate-600 px-4 py-2 hover:bg-slate-700 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
  warning:
    'bg-gradient-to-r from-cyan-500 to-cyan-600 px-4 py-2 hover:bg-cyan-700 hover:bg-none rounded-lg text-white text-md font-medium hover:cursor-pointer',
};

const length = {
  sm: 'text-sm px-2 py-1',
  md: 'text-base px-4 py-2',
  lg: 'text-md px-6 py-2',
};

interface ButtonInterface {
  children?: string;
  icon?: string;
  type?: 'primary' | 'secondary' | 'info' | 'success' | 'danger' | 'dark' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  loading?: boolean;
}

const Button: FC<ButtonInterface> = ({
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
    <button className={`${BgModel[type]} ${length[size]}`} onClick={onClick}>
      {icon && <i className={`ri-${icon} mr-1`}></i>}

      {children}
    </button>
  );
};

export default Button;
