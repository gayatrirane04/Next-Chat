const { createServer } = require('http');
const { Server } = require('socket.io');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port }); // nextjs instance
const handler = app.getRequestHandler(); // built in fxn
// create actual http server
app.prepare().then(()=>{
   const httpServer = createServer(handler); // servers react pgs
   const io = new Server(httpServer); // installing io(communicatn) thing in server
   
   // listen for new users joining , socket = indiv user connectn , socketid = uinque id for each user
   io.on('connection',(socket)=>{
      console.log('User Connected',socket.id);

      socket.on('send_message',(data) => {
      console.log('Message received:', data);
      // broadcast the message to all connected clients except the sender
      io.emit('receive_message',data);
   });

   //handle disconnect event
     socket.on('disconnect',()=>{
      console.log('User Disconnected',socket.id);
     });
   })

   httpServer.listen(3000,(err)=>{
     if(err) throw err;
     console.log('Ready on localhost:3000');
   });
   
})