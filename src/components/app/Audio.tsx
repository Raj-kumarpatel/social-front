import Card from '../shared/Card';
import Button from '../shared/Button';
import Context from '../../Context';
import { useContext, useEffect, useRef, useState } from 'react';
import CatchError from '../../lib/CatchError';
import { useNavigate, useParams } from 'react-router-dom';
import HttpInterceptor from '../../lib/HttpInterceptor';
import { Modal, notification } from 'antd';
import socket from '../../lib/socket';
import {
  callTimer,
  type CallType,
  type OnAnswerInterface,
  type OnCandidateInterface,
  type OnOfferInterface,
} from './Video';

const AudioChat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notify, notifyUi] = notification.useNotification();
  const [open, setOpen] = useState(false);
  const [timer, setTimer] = useState(0);
  const { user, liveActiveSession, sdp, setSdp } = useContext(Context);
  const [isMic, setIsMic] = useState(false);
  const localaudioRef = useRef<HTMLAudioElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const rtc = useRef<RTCPeerConnection | null>(null);
  const audioPlayer = useRef<HTMLAudioElement | null>(null);
  const [callStatus, setCallStatus] = useState<CallType>('pending');

  const stopAudioCall = () => {
    console.log('stop called');
    if (!audioPlayer.current) return;

    audioPlayer.current.pause();
    audioPlayer.current.currentTime = 0;
  };
  const playAudioCall = (src: string, loop = false) => {
    if (!audioPlayer.current) {
      audioPlayer.current = new Audio(src);
    }

    const audio = audioPlayer.current;

    audio.src = src;
    audio.loop = loop;
    audio.currentTime = 0;

    audio.play();
  };
  const toggleMic = async () => {
    try {
      if (!localStream.current && !isMic) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStream.current = stream;
        if (localaudioRef.current) {
          localaudioRef.current.srcObject = stream;
          // audioRef.current.play();
        }
        setIsMic(true);
      } else {
        localStream.current?.getTracks().forEach((track) => track.stop());
        localStream.current = null;
        if (localaudioRef.current) {
          localaudioRef.current.pause();
          localaudioRef.current.srcObject = null;
        }
        setIsMic(false);
      }
    } catch (error) {
      CatchError(error);
    }
  };

  const connection = async () => {
    const { data } = await HttpInterceptor.get('/twilio/turn-server');
    rtc.current = new RTCPeerConnection({ iceServers: data });
    const localStreaming = localStream.current;
    if (!localStreaming) return;

    localStreaming.getTracks().forEach((track) => {
      rtc.current?.addTrack(track, localStreaming);
    });
    rtc.current.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit('candidate', { candidate: e.candidate, to: id });
      }
    };
    rtc.current.onconnectionstatechange = () => {
      console.log(rtc.current?.connectionState);
    };
    rtc.current.ontrack = (e) => {
      if (e && remoteAudioRef.current) {
        const remoteStream = e.streams[0];
        remoteAudioRef.current.srcObject = remoteStream;
        remoteAudioRef.current.play().catch(() => {});
      }
    };
  };

  const startCall = async () => {
    try {
      await connection();
      if (!rtc.current) return;
      const offer = await rtc.current.createOffer();
      await rtc.current.setLocalDescription(offer);
      playAudioCall('/audio/ring.mp3', true);
      notify.open({
        title: <h1 className="capitalize text-semibold">{liveActiveSession.name}</h1>,
        description: 'Calling....',
        duration: 30,
        placement: 'bottomRight',
        onClose: stopAudioCall,
        actions: [
          <button
            key="end"
            className="px-2 py-1 rounded bg-rose-400 text-white hover:bg-rose-500"
            onClick={endCallLocal}
          >
            End call
          </button>,
        ],
      });

      setCallStatus('calling');
      socket.emit('offer', { offer, to: id, from: user, type: 'audio' });
    } catch (error) {
      CatchError(error);
    }
  };
  // accept call
  const AcceptCall = async (payload: OnOfferInterface) => {
    try {
      if (!localStream.current) {
        await toggleMic();
      }
      setSdp(null);
      await connection();
      if (!rtc.current) return;
      const offer = new RTCSessionDescription(payload.offer);
      await rtc.current.setRemoteDescription(offer);
      const answer = await rtc.current.createAnswer();
      await rtc.current.setLocalDescription(answer);
      setCallStatus('talking');
      notify.destroy();
      stopAudioCall();
      socket.emit('answer', { answer, to: id });
    } catch (error) {
      CatchError(error);
    }
  };

  // for local computer
  const endCallLocal = () => {
    setCallStatus('end');
    playAudioCall('/audio/rejected.mp3');
    notify.destroy();
    socket.emit('endCall', { to: id });
    endStreaming();
    setOpen(true);
  };

  // for remote computer
  const endCallRemote = () => {
    setCallStatus('end');
    playAudioCall('/audio/rejected.mp3');
    notify.destroy();
    endStreaming();
    setOpen(true);
  };

  //  end stream on local computer
  const endStreaming = () => {
    const localStreaming = localStream.current;
    if (!localStreaming) return;
    localStreaming.getTracks().forEach((track) => track.stop());
    if (localaudioRef.current) localaudioRef.current.srcObject = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
  };

  const handleOffer = (payload: OnOfferInterface) => {
    try {
      notify.open({
        title: <h1 className="capitalize text-semibold">{payload.from.name}</h1>,
        description: 'Incoming call',
        duration: 30,
        placement: 'bottomRight',
        onClose: stopAudioCall,
        actions: [
          <div key="incoming" className=" flex gap-3">
            <button
              className="px-2 py-1 rounded bg-green-400 text-white hover:bg-green-500"
              onClick={() => AcceptCall(payload)}
            >
              Accept
            </button>
            <button
              className="px-2 py-1 rounded bg-rose-400 text-white hover:bg-rose-500"
              onClick={endCallRemote}
            >
              Reject
            </button>
          </div>,
        ],
      });
      playAudioCall('/audio/ring.mp3', true);
      setCallStatus('incoming');
    } catch (error) {
      CatchError(error);
    }
  };

  // Connect both user via webrtc
  const handleOnCandidate = async (payload: OnCandidateInterface) => {
    try {
      if (!rtc.current) return;
      const candidate = new RTCIceCandidate(payload.candidate);
      await rtc.current.addIceCandidate(candidate);
    } catch (error) {
      CatchError(error);
    }
  };

  //  handleAnswerCandidate
  const handleAnswerCandidate = async (payload: OnAnswerInterface) => {
    try {
      if (!rtc.current) return;
      const answer = new RTCSessionDescription(payload.answer);
      await rtc.current.setRemoteDescription(answer);
      setCallStatus('talking');
      notify.destroy();
      stopAudioCall();
    } catch (error) {
      CatchError(error);
    }
  };

  useEffect(() => {
    toggleMic();
  }, []);

  // call notification when user is not at audio call page
  useEffect(() => {
    if (sdp) {
      notify.destroy();
      handleOffer(sdp);
    }
  }, [sdp]);

  // listen eventhandler

  useEffect(() => {
    socket.on('offer', handleOffer);
    socket.on('candidate', handleOnCandidate);
    socket.on('answer', handleAnswerCandidate);
    socket.on('endCall', endCallRemote);
    return () => {
      socket.off('offer', handleOffer);
      socket.off('candidate', handleOnCandidate);
      socket.off('answer', handleAnswerCandidate);
      socket.off('endCall', endCallRemote);
    };
  }, []);
  // increase timer during talking
  useEffect(() => {
    let interval: any;
    if (callStatus === 'talking') {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      clearInterval(interval);
    };
  }, [callStatus]);

  const handleRedirectCall = () => {
    setOpen(false);
    navigate('/app');
  };

  useEffect(() => {
    if (!liveActiveSession) {
      navigate('/app');
    }
  }, [liveActiveSession, navigate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2">
        <audio hidden ref={localaudioRef} muted playsInline />
        <audio hidden ref={remoteAudioRef} autoPlay playsInline />
        <Card title={user?.name} divider>
          <img
            src={user?.image || '/Images/Avatar.jpg'}
            alt="jpg"
            className="w-28 h-28 rounded-full object-cover"
          />
        </Card>
        <Card title={liveActiveSession?.name} divider>
          <img
            src={liveActiveSession?.image || '/Images/Avatar.jpg'}
            alt="jpg"
            className="w-28 h-28 rounded-full object-cover"
          />
        </Card>
      </div>
      <div className="flex justify-between items-center">
        <button
          className="bg-amber-500 hover:bg-amber-400 hover:cursor-pointer h-12 w-12 rounded-full text-white"
          onClick={toggleMic}
        >
          {isMic ? <i className="ri-mic-line"></i> : <i className="ri-mic-off-line"></i>}
        </button>
        <div className="flex gap-3 items-center">
          {callStatus === 'talking' && <label>{callTimer(timer)}</label>}
          {(callStatus === 'end' || callStatus === 'pending') && (
            <Button onClick={startCall} icon="phone-line" type="success" size="lg">
              Call
            </Button>
          )}
          {callStatus === 'talking' && (
            <Button onClick={endCallLocal} icon="close-circle-line" type="danger" size="lg">
              End
            </Button>
          )}
        </div>
      </div>
      <Modal open={open} footer={null} maskClosable centered onCancel={handleRedirectCall}>
        <div className="text-center">
          <h1 className="text-2xl font-semibold">call Ended</h1>
          <Button type="danger" onClick={handleRedirectCall}>
            Thank you !
          </Button>
        </div>
      </Modal>
      {notifyUi}
    </div>
  );
};

export default AudioChat;
