import  { useContext } from "react";
import { Link } from "react-router-dom";
import Context from "../Context";

export default function Home() {
  const { user } = useContext(Context);

  const getAppLink = (path:any) => {
    // If user not logged in → send to login
    if (!user) return "/login";
    return path;
  };

  return (
    <div className="bg-gray-950 text-white min-h-screen">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <h1 className="text-xl font-bold">ConnectX</h1>
        <div className="space-x-4 hidden md:flex">
          <Link to="/" className="hover:text-blue-400">Home</Link>
          <Link to="/login" className="hover:text-blue-400">Login</Link>
          <Link to="/signup" className="hover:text-blue-400">Signup</Link>
        </div>
        <Link to={getAppLink("/app/dashboard")} className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-500">Get Started</Link>
      </nav>

      {/* Hero Section */}
      <section className="text-center py-20 px-6">
        <h2 className="text-4xl md:text-6xl font-bold mb-6">
          Seamless Video, Audio & Chat
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-8">
          Connect instantly with high-quality video calls, crystal-clear audio, and real-time chat — all in one platform.
        </p>
        <div className="space-x-4">
          <Link to={getAppLink("/app/dashboard")} className="bg-blue-600 px-6 py-3 rounded-xl hover:bg-blue-500 inline-block">Start Calling</Link>
          <Link to="/signup" className="border border-gray-700 px-6 py-3 rounded-xl hover:bg-gray-800 inline-block">Create Account</Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="grid md:grid-cols-3 gap-6 px-6 py-16">
        <Link to={getAppLink("/app/video-chat/123")} className="bg-gray-900 p-6 rounded-2xl shadow-lg hover:bg-gray-800">
          <h3 className="text-xl font-semibold mb-3">📹 Video Call</h3>
          <p className="text-gray-400">High-definition video calls with low latency and smooth experience.</p>
        </Link>
        <Link to={getAppLink("/app/audio-chat/123")} className="bg-gray-900 p-6 rounded-2xl shadow-lg hover:bg-gray-800">
          <h3 className="text-xl font-semibold mb-3">🎧 Audio Call</h3>
          <p className="text-gray-400">Crystal-clear voice calls for uninterrupted communication.</p>
        </Link>
        <Link to={getAppLink("/app/chat/123")} className="bg-gray-900 p-6 rounded-2xl shadow-lg hover:bg-gray-800">
          <h3 className="text-xl font-semibold mb-3">💬 Chat</h3>
          <p className="text-gray-400">Real-time messaging with instant delivery and notifications.</p>
        </Link>
      </section>

      {/* About Section */}
      <section id="about" className="text-center px-6 py-16">
        <h2 className="text-3xl font-bold mb-4">Why Choose ConnectX?</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Built with modern technologies to ensure speed, reliability, and security. Whether it's personal or professional, stay connected anytime, anywhere.
        </p>
      </section>

      {/* CTA */}
      <section className="text-center py-16">
        <h2 className="text-3xl font-bold mb-4">Ready to Connect?</h2>
        <Link to={getAppLink("/app/dashboard")} className="bg-blue-600 px-8 py-3 rounded-xl hover:bg-blue-500 inline-block">Go to Dashboard</Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 text-center py-6 text-gray-500">
        © 2026 ConnectX. All rights reserved.
      </footer>
    </div>
  );
}

