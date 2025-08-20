import { Server } from 'socket.io';

let io;

export async function GET() {
  if (!io) {
    const httpServer = (await import('http')).createServer();
    io = new Server(httpServer, {
      path: '/api/socket',
      addTrailingSlash: false,
    });

    io.on('connection', (socket) => {
      console.log('User connected:', socket.id);

      socket.on('send_message', (data) => {
        console.log('Message received:', data);
        io.emit('receive_message', data);
      });

      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
      });
    });

    httpServer.listen(3001);
    console.log('Socket.IO server running on port 3001');
  }

  return new Response('Socket.IO server initialized', { status: 200 });
}