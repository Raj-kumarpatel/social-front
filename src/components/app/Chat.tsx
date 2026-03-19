import { useParams } from 'react-router-dom';
import Avatar from '../shared/Avatar';
import Button from '../shared/Button';
import Input from '../shared/Input';
import Form from '../shared/Form';
import socket from '../../lib/socket';
import { useContext, useEffect, useRef, useState, type ChangeEvent, type FC } from 'react';
import Context from '../../Context';
import useSWR from 'swr';
import Fetcher from '../../lib/Fetcher';
import CatchError from '../../lib/CatchError';
import HttpInterceptor from '../../lib/HttpInterceptor';
import { v4 as uuid } from 'uuid';
import Card from '../shared/Card';
import SmallButton from '../shared/Small.Button';
import moment from 'moment';
interface ChatInterface {
  from: string;
  message: string;
}
interface FileUploadProps {
  file: {
    path: string;
    type: string;
  };
}

const FileUpload: FC<FileUploadProps> = ({ file }) => {
  if (file.type.startsWith('video/')) {
    return <video src={file.path} controls className="w-full" />;
  }

  if (file.type.startsWith('image/')) {
    return <img src={file.path} alt="preview" className="w-full" />;
  }

  return (
    <Card>
      <i className="ri-file-line text-5xl"></i>
    </Card>
  );
};
const Chat = () => {
  const [chat, setChat] = useState<ChatInterface[]>([]);
  const chatContainer = useRef<HTMLDivElement | null>(null);
  const { id } = useParams();
  const { data } = useSWR(id ? `/chat/${id}` : null, id ? Fetcher : null);
  const { user } = useContext(Context);

  const handleMessage = (msg: ChatInterface) => {
    setChat((prev) => [...prev, msg]);
  };
  const handleAttachment = (data: any) => {
    setChat((prev) => [...prev, data]);
  };
  // set scroll height
  useEffect(() => {
    const chatDiv = chatContainer.current;
    if (chatDiv) {
      chatDiv.scrollTop = chatDiv?.scrollHeight;


    }
  }, [chat]);

  // fetch old db data
  useEffect(() => {
    if (data?.data) {
      setChat(data?.data);
    }
  }, [data?.data]);

  //  fetch all sockets
  useEffect(() => {
    socket.on('message', handleMessage);
    socket.on('attachment', handleAttachment);
    return () => {
      socket.off('message', handleMessage);
      socket.off('attachment', handleAttachment);
    };
  }, []);
  const handleForm = (values: any) => {
    const payload = {
      from: user,
      to: id,
      message: values.message,
    };
    setChat((prev) => [...prev, payload]);
    socket.emit('message', payload);
  };

  const hanldeFileSharing = async (e: ChangeEvent<HTMLInputElement>) => {
    try {
      const input = e.target
      if(!input.files) return
      const file = input.files[0]
      const url = URL.createObjectURL(file)
      const ext = file?.name.split('.').pop();
      const fileName = `${uuid()}.${ext}`;
      const path = `ShareFile/${fileName}`;
      const payload = {
        path,
        type: file?.type,
        status: 'private',
      };
      const options = {
        headers: {
          'Content-Type': file?.type,
        },
      };
      const { data } = await HttpInterceptor.post('/storage/upload', payload);
      await HttpInterceptor.put(data.url, file, options);
      
      const remoteMetaData ={
        file:{
          path:path,
          type:file.type
        }
      }
      const localMetaData ={
        file:{
          path:url,
          type:file.type
        }
      }
      
      const newAttach = {
        from: user,
        to: id,
        message: fileName,

      };
      setChat((prev) => [...prev, {...newAttach,...localMetaData}]);
      socket.emit('attachment',{...newAttach,...remoteMetaData});
    } catch (error) {
      CatchError(error);
    }
  };

  const downloadNow = async(fileName:string)=>{
    try {
       const path = `ShareFile/${fileName}`
       
       const { data} = await HttpInterceptor.post("/storage/download" ,{path})
       const a =document.createElement("a")
         a.href = data.url
         a.download = fileName
         a.click()
         a.remove()

    } catch (error) {
      CatchError(error)
    }

  }
  return (
    <div>
      <div className="h-[450px] overflow-auto space-y-12 pr-6" ref={chatContainer}>
        {chat.map((item: any, index: number) => (
          <div className="space-y-6 " key={index}>
            {item.from.id === user.id || item.from._id === user.id ? (
              <div className="flex items-start gap-4">
                <Avatar image={user.image || '/Images/Avatar.jpg'} size="lg" />
                <div className=" flex flex-col gap-3 relative bg-rose-50 px-4 py-2 flex-1 rounded-lg border border-pink-200">
                  <h1 className="text-black font-medium">You:</h1>

                  {item.file && <FileUpload file={item.file} />}
                  <label className="text-pink-500">{item.message}</label>
                  {item.file && (
                    <div className="w-full">
                      <SmallButton type="secondary" onClick={()=>downloadNow(item.message)}>Download Now</SmallButton>
                    </div>
                  )}
                  <div className="text-gray-500 text-right text-xs">
                    {moment().format('MMM DD, YYYYY  hh:mm:ss A')}
                  </div>
                  <i className="ri-arrow-left-s-fill absolute top-0 -left-5 text-4xl text-rose-50"></i>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4">
                <div className="flex flex-col gap-3 relative bg-violet-50 px-4 py-2 flex-1 rounded-lg border border-violet-200">
                  <h1 className="text-black font-medium">{item.from.name}</h1>
                  {item.file && <FileUpload file={item.file} />}
                  <label className="text-pink-500">{item.message}</label>

                  {item.file && (
                    <div className="w-full">
                      <SmallButton type="success" onClick={()=>downloadNow(item.message)}>Download Now</SmallButton>
                    </div>
                  )}
                  <div className="text-gray-500 text-right text-xs">
                    {moment().format('MMM DD, YYYYY  hh:mm:ss A')}
                  </div>

                  <i className="ri-arrow-right-s-fill absolute top-0 -right-5 text-4xl text-violet-50"></i>
                </div>
                <Avatar image={item.from.image || '/Images/Avatar.jpg'} size="lg" />
                <div></div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-4 p-3 ">
        <Form className="flex flex-1 gap-4" onValue={handleForm} reset>
          <Input name="message" placeholder="Type your message here..." />
          <Button type="secondary" icon="send-plane-fill" size="lg">
            Send
          </Button>
        </Form>
        <button className="w-12 h-12 bg-rose-100 rounded-full hover:bg-rose-200 relative">
          <i className="ri-attachment-2 text-rose-500"></i>
          <input
            type="file"
            className="opacity-0 h-full w-full top-0 left-0 absolute rounded-full"
            onChange={hanldeFileSharing}
          ></input>
        </button>
      </div>
    </div>
  );
};

export default Chat;
