import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../shared/Avatar';
import Card from '../shared/Card';
import { useContext, useEffect, useRef, useState } from 'react';
import HttpInterceptor from '../../lib/HttpInterceptor';
import { v4 as uuid } from 'uuid';
import Context from '../../Context';
import useSWR, { mutate } from 'swr';
import Fetcher from '../../lib/Fetcher';
import CatchError from '../../lib/CatchError';
import { useMediaQuery } from 'react-responsive';
import Logo from '../shared/Logo';
import IconButton from '../shared/IconButton';
import OnlineFriends from './friend/OnlineFriends';
import socket from '../../lib/socket';
import type { OnOfferInterface } from './Video';
import FriendSuggestion from './friend/FriendSuggestion';
import FriendRequest from './friend/FriendRequest';
import { notification } from 'antd';
const Layout = () => {
  const navigate = useNavigate();
  const [notify, notifyUi] = notification.useNotification();
  const { liveActiveSession, setLiveActiveSession,setSdp } = useContext(Context);
    const audioPlayer = useRef<HTMLAudioElement | null>(null);
  const isMobile = useMediaQuery({ query: '(max-width: 1224px)' });
  const { user, setUser } = useContext(Context);
  const { pathname } = useLocation();
  const params = useParams();
  const paramArray = Object.keys(params);
  const { error } = useSWR('/auth/refresh-token', Fetcher, {
    refreshInterval: 8 * 60 * 1000,
    shouldRetryOnError: false,
  });
 


  useEffect(() => {
    if (error) {
      logout();
    }
  }, [error]);

  const [leftAsideSize, setLeftAsideSize] = useState(0);
  const [collapseSize, setCollapseSize] = useState(0);

  useEffect(() => {
    setLeftAsideSize(isMobile ? 0 : 350);
    setCollapseSize(140);
  }, [isMobile]);
  const menus = [
    {
      icon: 'ri-home-9-line',
      href: '/app/dashboard',
      label: 'dashboard',
    },
    {
      icon: 'ri-chat-smile-3-line',
      href: '/app/my-posts',
      label: 'my posts',
    },
    {
      icon: 'ri-group-line',
      href: '/app/friends',
      label: 'friends',
    },
  ];

   const stopAudioCall = () => {
    if (!audioPlayer.current) return;

    audioPlayer.current.pause();
    audioPlayer.current.currentTime = 0;
    audioPlayer.current.src = '';
  };
  const playAudioCall = (src: string, loop: boolean = false) => {
    stopAudioCall();
    if (!audioPlayer.current) {
      audioPlayer.current = new Audio();
    }
    const player = audioPlayer.current;
    if (!player) return;
    player.src = src;
    player.loop = loop;
    player.load();
    player.play()
  };


  const uploadImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.click();
    input.onchange = async () => {
      if (!input.files) return;

      const file = input.files[0];
      const path = `profile-pictures/${uuid()}.png`;

      const payload = {
        path,
        type: file.type,
        status: 'public-read',
      };

      try {
        const options = {
          headers: {
            'Content-Type': file.type,
          },
        };
        const { data } = await HttpInterceptor.post('/storage/upload', payload);
        await HttpInterceptor.put(data.url, file, options);
        const { data: session } = await HttpInterceptor.put('/auth/update-profile', { path });
        setUser((prev: any) => ({ ...prev, image: session.image }));
        mutate('/auth/refresh-token');
      } catch (error) {
        CatchError(error);
      }
    };
  };
  const logout = async () => {
    try {
      await HttpInterceptor.post('/auth/logout');
      navigate('/login');
    } catch (err) {
      CatchError(err);
    }
  };

  const ActiveSessionUi = () => {
    useEffect(() => {
      if (!liveActiveSession) {
        navigate('/app');
        
      }
    }, [liveActiveSession, navigate]);

    if (!liveActiveSession) {
      return null;
    }

    return (
      <div className="flex gap-2">
        <img
          src={liveActiveSession.image || '/Images/Avatar.jpg'}
          className="w-12 h-12 rounded-full object-cover"
          alt="avatar"
        />
        <div className="flex flex-col">
          <h1 className="font-semibold capitalize">{liveActiveSession.name}</h1>
          <label className="text-xs text-green-400">Online</label>
        </div>
      </div>
    );
  };
  const handleOffer = (payload: OnOfferInterface) => {
    setSdp(payload)
    setLiveActiveSession(payload.from);
    if(payload.type === "video"){
     navigate(`/app/video-chat/${payload.from.socketId}`);
     return
    }
    if(payload.type === "audio"){
     navigate(`/app/audio-chat/${payload.from.socketId}`);
     return
    }
    
  };

   const startChat = (payload: any)=>{
        notify.destroy()
        setLiveActiveSession(payload.from)
        navigate(`/app/chat/${payload.from.id}`)
    }

    const onMessage = (payload: any)=>{
        if(location.href.includes("/app/chat"))
            return

        playAudioCall("/audio/chat.mp3")
        notify.open({
            title: <h1 className="font-medium capitalize">{payload.from.fullname}</h1>,
            description: payload.message,
            placement: 'bottomRight',
            duration: 30,
            actions: [
                <button key="chat" className="bg-green-400 hover:bg-green-500 text-white rounded px-6 py-2" onClick={()=>startChat(payload)}>Start chat</button>
            ]
        })
    }

  useEffect(() => {
    socket.on('offer', handleOffer);
     socket.on("message", onMessage)
    return () => {
      socket.off('offer', handleOffer);
       socket.off("message", onMessage)
    };

  });
  return (
    <div className="min-h-screen ">
      <nav className="lg:hidden flex px-6 py-4 justify-between items-center bg-gradient-to-br from-indigo-900 via-purple-800 to-blue-900 w-full sticky top-0 left-0 z-[2000]">
        <Logo />
        <div className="flex gap-4">
          <IconButton icon="logout-circle-line" type="warning" onClick={logout} />
          <Link to={'/app/friends'}>
            {' '}
            <IconButton icon="chat-ai-line" type="success" />
          </Link>
          <IconButton
            icon="menu-3-line"
            type="danger"
            onClick={() => setLeftAsideSize((prev) => (prev === 0 ? 250 : 0))}
          />
        </div>
      </nav>
      {/* Left Aside */}

      <aside
        className="bg-white text-white h-full overflow-hidden fixed top-0 left-0 z-[20000] transition-all duration-300 lg:p-8"
        style={{ width: leftAsideSize }}
      >
        <div className=" p-8 h-full space-y-6 lg:rounded-2xl bg-gradient-to-br from-indigo-900 via-purple-800 to-blue-900">
          {leftAsideSize === collapseSize ? (
            <i className="ri-user-fill text-xl text-white animate__animated animate__fadeIn "></i>
          ) : (
            <div className="animate__animated animate__fadeIn">
              {user && (
                <Avatar
                  image={user.image || '/Images/Avatar.jpg'}
                  title={user.name}
                  subtitle={user.email}
                  titleColor="white"
                  subtitleColor="#ddd"
                  onClick={uploadImage}
                />
              )}
            </div>
          )}

          {menus.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              className="flex gap-2 items-center text-gray-300 py-2 hover:text-white hover:cursor-pointer"
            >
              <i className={`${item.icon} text-xl`}></i>
              <label className={`capitalize ${leftAsideSize === collapseSize ? 'hidden' : ''}`}>
                {item.label}
              </label>
            </Link>
          ))}
          <button
            onClick={logout}
            className="flex gap-2 items-center text-gray-300 py-2 hover:text-white hover:cursor-pointer"
          >
            <i className="ri-logout-circle-line"></i>
            <label className={`capitalize ${leftAsideSize === collapseSize ? 'hidden' : ''}`}>
              logout
            </label>
          </button>
        </div>
      </aside>

      {/* Main Section */}

      <section
        className=" flex lg:flex-row flex-col gap-4 lg:py-8 p-6 "
        style={{
          marginLeft: isMobile ? 0 : leftAsideSize,
        }}
      >
        <div className="flex-1 order:2 lg:order-1">
          <Card
            title={
              <div className="flex gap-2 px-2">
                <button
                  className=" lg:block hidden h-8 w-8 rounded-lg bg-gray-100 hover:bg-slate-200"
                  onClick={() => setLeftAsideSize(leftAsideSize === 350 ? collapseSize : 350)}
                >
                  <i className="ri-arrow-left-line"></i>
                </button>
                <h1 className="capitalize">
                  {paramArray.length === 0 ? (
                    pathname.split('/').pop()?.split('-').join(' ')
                  ) : (
                    <ActiveSessionUi />
                  )}
                </h1>
              </div>
            }
            divider
          >
            <Outlet />
          </Card>
        </div>

        <aside className=" bg-white p-8 lg:w-[400px] lg:px-2 w-full order:1 lg:order-2">
          <FriendRequest/>
          <FriendSuggestion/>
          <OnlineFriends />
        </aside>
      </section>
      {notifyUi}
    </div>
  );
};

export default Layout;
