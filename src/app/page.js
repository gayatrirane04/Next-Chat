'use client';
import {io} from 'socket.io-client';
import { useUser, SignedIn, SignedOut } from '@clerk/nextjs';
import { useState , useEffect } from 'react';

function ChatApp() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hey! Let's chat ", sender: "other", time: "00:00 AM" },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [socket,setsocket] = useState(null);
  const { user, isLoaded } = useUser();
  const[userId,setUserId] = useState(null);


  if(!isLoaded){
     return<div className="flex items-center justify-center h-screen">Loading...</div>
  }


  useEffect(()=>{
    const socketConnection = io('http://localhost:3002'); // connect to socket server
    setsocket(socketConnection); // store connection in the state

     socketConnection.on('connect', () => {
       console.log('Connected with ID:', socketConnection.id);
       setUserId(socketConnection.id); // get unique id for each user
      });

     socketConnection.on('receive_message',(data)=>{
      console.log('Received message:', data);
      setMessages(prev=>[...prev,data]); // update messages with new data
       }); 
       return () => socketConnection.close(); // cleanup when connection unmounts
  },[]);

  const sendMessage = () => {
    if (newMessage.trim() && socket) {
      const message = {
        id: Date.now(),
        text: newMessage,
        sender: socket.id,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      socket.emit('send_message',message) // send to server 
      setNewMessage(''); // clear i/p field
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-emerald-600 text-white p-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-400 rounded-full flex items-center justify-center">
            <span className="text-lg font-bold">{user?.firstName?.[0] || 'U'} </span>
          </div>
          <div>
            <h1 className="font-semibold text-lg">{user?.firstName || 'User' }</h1>
            <p className="text-emerald-200 text-sm">Online</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === userId? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender === userId
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-gray-800 shadow-md'
              }`}
            >
              <p className="text-sm">{message.text}</p>
              <p className={`text-xs mt-1 ${
                message.sender === userId ? 'text-emerald-200' : 'text-gray-500'
              }`}>
                {message.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex space-x-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <button
            onClick={sendMessage}
            className="bg-emerald-600 text-white px-6 py-2 rounded-full hover:bg-emerald-700 transition-colors font-medium"
          > 
           Send
          </button>
        </div>
      </div>
    </div>
  ); 
}

export default function HomePage() {
  return (
    <>
      <SignedOut>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Welcome to Chat App</h1>
            <p>Please sign in to start chatting</p>
          </div>
        </div>
      </SignedOut>
      
      <SignedIn>
        <ChatApp />
      </SignedIn>
    </>
  );
}
