import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // apne frontend ka URL yahan daalna hai (for now '*')
  },
})
export class TodoGateway {
  @WebSocketServer()
  server: Server;

  // Ye method har client ko realtime update bhejta hai
  sendTodoUpdate(todo: any) {
    this.server.emit('todoUpdated', todo);
  }

  sendTodoCreated(todo: any) {
    this.server.emit('todoCreated', todo);
  }

  sendTodoDeleted(todoId: string) {
    this.server.emit('todoDeleted', { id: todoId });
  }
}
