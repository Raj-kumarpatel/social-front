import { useContext, useEffect, useState } from 'react';
import Card from '../../shared/Card';
import socket from '../../../lib/socket';
import { useNavigate } from 'react-router-dom';
import Context from '../../../Context';

const OnlineFriends = () => {
  const navigate = useNavigate()
  const { user,setLiveActiveSession } = useContext(Context);
  const [onlineUser, setOnlineUser] = useState([]);
  const handleUser = (users: any) => {
    setOnlineUser(users);
  };

  useEffect(() => {
    socket.on('online', handleUser);
    socket.emit('get-online');

    return () => {
      socket.off('online', handleUser);
    };
  }, []);

  const generateActiveSession = (url:string,user:any)=>{
    setLiveActiveSession(user)
       navigate(url)
  }
  return (
    <Card title="Online Friends" divider>
      <div className="space-y-3">
        {user &&
          onlineUser
            .filter((item: any) => item.id != user.id)
            ?.map((item: any, index) => (
              <div key={index} className="flex gap-2">
                <img src="/Images/Avatar.jpg" className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <h1 className="font-semibold capitalize">{item.name}</h1>
                  <div className="flex items-center gap-3">
                    <label className="font-semibold text-green-500 text-[10px]">Online</label>
                    <button
                      onClick={() => generateActiveSession(`/app/chat/${item.id}`,item)}
                      className="curser-pointer"
                    >
                      <i className="ri-chat-ai-line text-rose-400"></i>
                    </button>
                    <button
                      onClick={() => generateActiveSession(`/app/audio-chat/${item.id}`,item)}
                      className="curser-pointer"
                    >
                      <i className="ri-phone-line text-green-400"></i>
                    </button>

                    <button
                      onClick={() => generateActiveSession(`/app/video-chat/${item.id}`,item)}
                      className="curser-pointer"
                    >
                      <i className="ri-video-on-ai-line text-amber-400"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </Card>
  );
};

export default OnlineFriends;
