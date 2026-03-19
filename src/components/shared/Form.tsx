import { type FC, type FormEvent, type ReactNode } from 'react';

export type FormDataType = Record<string, string>;

interface FormInterface {
  children: ReactNode;
  className: string;
  reset?:boolean
  onValue?: (formValue: FormDataType) => void;
}

const Form: FC<FormInterface> = ({ children, className, onValue ,reset=false}) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = e.currentTarget;
    const formValue = new FormData(data);
    const formData: FormDataType = {};
    formValue.forEach((value, name) => {
      formData[name] = value.toString();
    });
    if (onValue)
    {
      onValue(formData);
      reset && data.reset()
    }

  };

  return (
    <form className={className} onSubmit={handleSubmit}>
      {children}
    </form>
  );
};

export default Form;
