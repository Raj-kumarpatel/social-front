import { useContext, useEffect, useRef, useState } from 'react';
import Button from '../shared/Button';
import CatchError from '../../lib/CatchError';
import { toast } from 'react-toastify';
import socket from '../../lib/socket';
import { useNavigate, useParams } from 'react-router-dom';
import { Modal, notification } from 'antd';
import Context from '../../Context';
import HttpInterceptor from '../../lib/HttpInterceptor';

 export const callTimer = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export type CallType = 'pending' | 'calling' | 'incoming' | 'talking' | 'rejected' | 'end';
export type AudioSrcType = '/audio/ring.mp3' | '/audio/rejected.mp3';

export interface OnOfferInterface {
  offer: RTCSessionDescriptionInit;
  from: any;
  type: "video" | "audio" | "chat"
}
export interface OnAnswerInterface {
  answer: RTCSessionDescriptionInit;
  from: string;
}

export interface OnCandidateInterface {
  candidate: RTCIceCandidateInit;
  from: string;
}
const Video = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { liveActiveSession, user, sdp, setSdp } = useContext(Context);
  const { id } = useParams();
  const [notify, notifyUi] = notification.useNotification();
  //  all useref
  const localVideoContainerRef = useRef<HTMLDivElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoContainerRef = useRef<HTMLDivElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const rtcRef = useRef<RTCPeerConnection | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // all useState
  const [isVideoSharing, setIsVideoSharing] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isMic, setIsMic] = useState(false);
  const [callStatus, setCallStatus] = useState<CallType>('pending');
  const [timer, setTimer] = useState(0);

  const toggleVideo = async () => {
    const localVideo = localVideoRef.current;

    if (!localVideo) return;

    try {
      let stream = videoStreamRef.current;

      // Agar stream exist nahi karti (camera pehli baar start ho raha hai)
      if (!stream) {
        // User se camera aur microphone permission le rahe hain
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

        // Stream ko ref me store kar diya taaki baad me reuse ho sake
        videoStreamRef.current = stream;

        // Local video element me camera stream show kar rahe hain
        localVideo.srcObject = stream;

        // Current WebRTC peer connection
        const rtc = rtcRef.current;

        // Agar peer connection exist karta hai
        if (rtc) {
          // Stream ke sabhi tracks (video + audio) peer connection me add kar rahe hain
          stream.getTracks().forEach((track) => {
            // Track ko WebRTC connection me add kar diya
            // Isse remote user ko camera aur mic mil jayega
            rtc.addTrack(track, stream!);
          });
        }
        setIsMic(true);
      }

      // Stream se video track nikal rahe hain
      const videoTrack = stream.getVideoTracks()[0];

      // Agar video track exist karta hai
      if (videoTrack) {
        // enabled toggle kar rahe hain
        // true → camera ON
        // false → camera OFF
        videoTrack.enabled = !isVideoSharing;
      }

      // React state update
      // camera on/off UI update ho jayega
      setIsVideoSharing(!isVideoSharing);

    } catch (error) {
      // Agar camera permission deny ho ya koi error aaye
      CatchError(error);
    }
  };

  const toggleMic = () => {
    try {
      const micStream = videoStreamRef.current;
      const audioTrack = micStream?.getTracks().find((tracks) => tracks.kind === 'audio');
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMic(audioTrack.enabled);
      }
    } catch (error) {
      CatchError(error);
    }
  };
  const toggleScreen = async () => {
    const localVideo = localVideoRef.current;
    if (!localVideo) return;
    try {
      if (!isScreenSharing) {
        setIsVideoSharing(false);
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenShareTrack = stream.getVideoTracks()[0];
        const senderVideoTracks = rtcRef.current
          ?.getSenders()
          .find((s) => s.track?.kind === 'video');
        if (screenShareTrack && senderVideoTracks) {
          await senderVideoTracks.replaceTrack(screenShareTrack);
        }
        localVideo.srcObject = stream;
        videoStreamRef.current = stream;
        setIsScreenSharing(true);
        // detect video sharing off
        screenShareTrack.onended = async () => {
          setIsScreenSharing(false);
          const videoCamStream = await navigator.mediaDevices.getUserMedia({ video: true });
          const videoTrack = videoCamStream.getVideoTracks()[0];
          const senderTracks = rtcRef.current?.getSenders().find((s) => s.track?.kind === 'video');
          if (videoTrack && senderTracks) {
            await senderTracks.replaceTrack(videoTrack);
          }
          localVideo.srcObject = videoCamStream;
          videoStreamRef.current = videoCamStream;
          setIsVideoSharing(true);
        };
      } else {
        videoStreamRef.current?.getTracks().forEach((track) => track.stop());
        localVideo.srcObject = null;
        videoStreamRef.current = null;
        setIsScreenSharing(false);
        setIsVideoSharing(true);
      }
    } catch (error) {
      CatchError(error);
    }
  };
  const toggleFullScreen = (type: 'local' | 'remote') => {
    try {
      if (!isScreenSharing && !isVideoSharing) {
        return toast.warn('Please start video or screen sharing first', { position: 'top-center' });
      }
      const VideoContainer =
        type === 'local' ? localVideoContainerRef.current : remoteVideoContainerRef.current;
      if (!VideoContainer) return;
      if (!document.fullscreenElement) {
        VideoContainer.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    } catch (error) {
      CatchError(error);
    }
  };

  const webRtcConnection = async () => {
    const { data } = await HttpInterceptor.get('/twilio/turn-server');
    rtcRef.current = new RTCPeerConnection({ iceServers: data });
    let Videostream = videoStreamRef.current;
    if (!Videostream) {
      Videostream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      videoStreamRef.current = Videostream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = Videostream;
      }
    }
    const rtc = rtcRef.current;
    if (!rtc) return;
    if (Videostream) {
      Videostream.getTracks().forEach((track) => {
        rtc.addTrack(track, Videostream);
      });
    }

    rtcRef.current.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit('candidate', { candidate: e.candidate, to: id });
      }
    };
    rtcRef.current.onconnectionstatechange = () => {
      console.log(rtc.connectionState);
    };
    rtcRef.current.ontrack = (e) => {
      const remoteStream = e.streams[0];
      const remoteVideo = remoteVideoRef.current;
      if (!remoteVideo || !remoteStream) return;
      remoteVideo.srcObject = remoteStream;
      const videoTracks = remoteStream.getVideoTracks()[0];
      if (!videoTracks) return;
      if (videoTracks) {
        videoTracks.onmute = () => {
          remoteVideo.pause();
          remoteVideo.style.display = 'none';
        };
        videoTracks.onunmute = () => {
          remoteVideo.style.display = 'block';
          remoteVideo.play();
        };
        videoTracks.onended = () => {
          remoteVideo.srcObject = null;
          remoteVideo.style.display = 'none';
        };
      }
    };
  };

  // stop audio call
  const stopAudioCall = () => {
    if (!audioRef.current) return;
    const player = audioRef.current;
    player.pause();
    player.currentTime = 0;
  };

  //  play audio
  const playAudio = (src: AudioSrcType, loop: boolean = false) => {
    stopAudioCall();
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const player = audioRef.current;
    player.src = src;
    player.loop = loop;
    player.load();
    player.play()
  };
  const handleStartCall = async () => {
    try {
      if (!isVideoSharing && !isScreenSharing) {
        return toast.warn('Please start video or screen sharing first', { position: 'top-center' });
      }
      await webRtcConnection();
      const offer = await rtcRef.current?.createOffer();
      await rtcRef.current?.setLocalDescription(offer);
      setCallStatus('calling');
      playAudio('/audio/ring.mp3', true);
      notify.open({
        title: <h1 className="capitalize text-semibold">{liveActiveSession.name}</h1>,
        description: 'Calling....',
        duration: 30,
        onClose: stopAudioCall,
        placement: 'bottomRight',
        actions: [
          <button
            onClick={endCallLocal}
            key="end"
            className="px-2 py-1 rounded bg-rose-400 text-white hover:bg-rose-500"
          >
            End call
          </button>,
        ],
      });
      socket.emit('offer', { offer, to: id, from: user, type:"video" });
    } catch (error) {
      CatchError(error);
    }
  };
  //  accept call
  const AcceptCall = async (payload: OnOfferInterface) => {
    await webRtcConnection();
    if (!rtcRef.current) return;
    const offer = new RTCSessionDescription(payload.offer);
    await rtcRef.current.setRemoteDescription(offer);
    const answer = await rtcRef.current.createAnswer();
    await rtcRef.current.setLocalDescription(answer);
    setCallStatus('talking');
    notify.destroy();
    stopAudioCall();
    socket.emit('answer', { answer, to: id });
    setSdp(null);
  };
  //  end stream on local computer
  const endStreaming = () => {
    const localStream = videoStreamRef.current;
    if (!localStream) return;
    localStream.getTracks().forEach((track) => track.stop());
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };
  // for local computer
  const endCallLocal = () => {
    setCallStatus('end');
    playAudio('/audio/rejected.mp3');
    notify.destroy();
    socket.emit('endCall', { to: id });
    endStreaming();
    setOpen(true);
  };
  // for remote computer
  const endCallRemote = () => {
    setCallStatus('end');
    playAudio('/audio/rejected.mp3');
    notify.destroy();
    endStreaming();
    setOpen(true);
  };
  // eventlistners
  const handleOffer = (payload: OnOfferInterface) => {
    try {
      setCallStatus('incoming');
      notify.open({
        title: <h1 className="capitalize text-semibold">{payload.from.name}</h1>,
        description: 'Incoming call',
        duration: 30,
        placement: 'bottomRight',
        actions: [
          <div key="incoming" className=" flex gap-3">
            <button
              className="px-2 py-1 rounded bg-green-400 text-white hover:bg-green-500"
              onClick={() => AcceptCall(payload)}
            >
              Accept
            </button>
            ,
            <button
              className="px-2 py-1 rounded bg-rose-400 text-white hover:bg-rose-500"
              onClick={endCallRemote}
            >
              Reject
            </button>
            ,
          </div>,
        ],
      });
    } catch (error) {
      CatchError(error);
    }
  };

  // Connect both user via webrtc
  const handleOnCandidate = async (payload: OnCandidateInterface) => {
    try {
      if (!rtcRef.current) return;
      //  if (!rtcRef.current.remoteDescription) return;
      const candidate = new RTCIceCandidate(payload.candidate);
      await rtcRef.current.addIceCandidate(candidate);
    } catch (error) {
      CatchError(error);
    }
  };

  //  handleAnswerCandidate
  const handleAnswerCandidate = async (payload: OnAnswerInterface) => {
    try {
      if (!rtcRef.current) return;
      const answer = new RTCSessionDescription(payload.answer);
      await rtcRef.current.setRemoteDescription(answer);
      setCallStatus('talking');
      notify.destroy();
      stopAudioCall();
    } catch (error) {
      CatchError(error);
    }
  };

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
  // Runs when component unmounts (page change, route change, refresh, component destroy)
  useEffect(() => {
    return () => {
      videoStreamRef.current?.getTracks().forEach((t) => t.stop());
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

  // pagereload during talking
  useEffect(() => {
    if (!liveActiveSession) {
      endCallLocal();
    }
  }, [liveActiveSession]);

  // call notification when user is not at video call page
  useEffect(() => {
    if (sdp) {
      notify.destroy();
      handleOffer(sdp);
    }
  });

  const handleRedirectCall = () => {
    setOpen(false);
    navigate('/app');
  };
  return (
    <div className="space-y-8">
      <div
        ref={remoteVideoContainerRef}
        className="relative  bg-black h-full rounded-xl w-full h-0 pb-[56.25%]"
      >
        <video
          ref={remoteVideoRef}
          className="absolute top-0 left-0 w-full h-full"
          autoPlay
          playsInline
        ></video>
        <button
          className="absolute bottom-5 left-5 text-xs text-white py-1 px-2 bg-blue-500 rounded-lg"
          style={{
            background: 'rgba(0,0,0,0.7)',
          }}
        >
          rahul
        </button>
        <button
          onClick={() => toggleFullScreen('remote')}
          className="absolute bottom-5 right-5 text-xs text-white py-1 px-2 bg-blue-500 rounded-lg duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
          style={{
            background: 'rgba(0,0,0,0.7)',
          }}
        >
          <i className="ri-fullscreen-exit-line hover:cursor-pointer"></i>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div
          className="relative bg-black h-full rounded-xl w-full h-0 pb-[56.25%]"
          ref={localVideoContainerRef}
        >
          <video
            ref={localVideoRef}
            className="absolute top-0 left-0 w-full h-full "
            autoPlay
            playsInline
          ></video>
          <button
            className="absolute bottom-2 left-2 text-[8px] text-white py-1 px-2 rounded-lg"
            style={{
              background: 'rgba(255,255,255,0.1)',
            }}
          >
            Romit kumar
          </button>
          <button
            onClick={() => toggleFullScreen('local')}
            className="absolute bottom-2 right-2 text-xs text-white py-1 px-2 bg-blue-500 rounded-lg duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
            style={{
              background: 'rgba(0,0,0,0.7)',
            }}
          >
            <i className="ri-fullscreen-exit-line hover:cursor-pointer"></i>
          </button>
        </div>
        <Button type="primary" icon="user-add-line">
          Add
        </Button>
      </div>
      <div className="flex justify-between items-center ">
        <div className="space-x-4">
          <button
            onClick={toggleVideo}
            className={`w-12 h-12 rounded-full text-white cursor-pointer ${
              isVideoSharing ? 'bg-green-400 hover:bg-green-500' : 'bg-red-400 hover:bg-red-500'
            }`}
          >
            {isVideoSharing ? (
              <i className="ri-video-on-line"></i>
            ) : (
              <i className="ri-video-off-line"></i>
            )}
          </button>
          <button
            onClick={toggleMic}
            className="w-12 h-12 rounded-full text-white cursor-pointer bg-amber-400 hover:bg-amber-500"
          >
            {isMic ? <i className="ri-mic-line"></i> : <i className="ri-mic-off-line"></i>}
          </button>
          <button
            onClick={toggleScreen}
            className={`w-12 h-12 rounded-full text-white cursor-pointer ${
              isScreenSharing ? 'bg-blue-400 hover:bg-blue-500' : 'bg-red-400 hover:bg-red-500'
            }`}
          >
            {isScreenSharing ? (
              <i className="ri-cast-line"></i>
            ) : (
              <i className="ri-stop-circle-line"></i>
            )}
          </button>
        </div>
        <div className="flex gap-3 items-center">
          {callStatus === 'talking' && <label>{callTimer(timer)}</label>}
          {(callStatus === 'end' || callStatus === 'pending') && (
            <Button onClick={handleStartCall} icon="phone-line" type="success" size="lg">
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

export default Video;
