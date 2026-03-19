import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import type { FC } from 'react';

const toolbars: string[] = [
  'heading',
  '|',
  'bold',
  'italic',
  '|',
  'numberedList',
  'bulletedList',
  '|',
  'undo',
  'redo',
];
interface EditorInterface {
  value: string;
  onChange: (v:any) => void;
}
const Editor: FC<EditorInterface> = ({value, onChange}) => {
  const handleChange = (_: any, editor: any) => {
    const data = editor.getData();
    onChange(data);
  };
  return (
    <CKEditor
      editor={ClassicEditor as any}
      config={{ toolbar: toolbars }}
      data={value}
      onChange={handleChange}
    />
  );
};

export default Editor;
