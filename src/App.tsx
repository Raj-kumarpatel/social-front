import { BrowserRouter, Route, Routes } from 'react-router-dom';
import 'remixicon/fonts/remixicon.css';
import 'animate.css';
import Home from './components/Home';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Layout from './components/app/Layout';
import Audio from './components/app/Audio';
import Video from './components/app/Video';
import Chat from './components/app/Chat';
import Dashboard from './components/app/Dashboard';
import Post from './components/app/Post';
import { ToastContainer } from 'react-toastify';
import Context from './Context';
import { useState } from 'react';
import AuthGuard from './guards/AuthGuard';
import RedirectGuard from './guards/RedirectGuard';
import FriendList from './components/app/friend/FriendList';
const App = () => {
  const [user, setUser] = useState(null);
   const [liveActiveSession, setLiveActiveSession] = useState(null);
   const [sdp,setSdp] = useState(null)
  return (
    <Context.Provider value={{ user, setUser,liveActiveSession, setLiveActiveSession,sdp,setSdp }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route element={<RedirectGuard/>}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>
          <Route element={<AuthGuard />}>
            <Route path="/app" element={<Layout />}>
              <Route path="audio-chat/:id" element={<Audio />} />
              <Route path="video-chat/:id" element={<Video />} />
              <Route path="chat/:id" element={<Chat />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="friends" element={<FriendList />} />
              <Route path="my-posts" element={<Post />} />
            </Route>
          </Route>
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </Context.Provider>
  );
};

export default App;
