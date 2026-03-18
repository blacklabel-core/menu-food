import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { DEFAULT_CORS_ORIGINS } from '../../constants';

@WebSocketGateway({
  cors: {
    origin: DEFAULT_CORS_ORIGINS,
    credentials: true,
  },
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(OrdersGateway.name);
  private establishmentRooms: Map<string, Set<string>> = new Map();

  handleConnection(client: Socket) {
    this.logger.log(`Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Cliente desconectado: ${client.id}`);
    this.establishmentRooms.forEach((clients, establishmentId) => {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.establishmentRooms.delete(establishmentId);
      }
    });
  }

  joinEstablishmentRoom(clientId: string, establishmentId: string) {
    if (!this.establishmentRooms.has(establishmentId)) {
      this.establishmentRooms.set(establishmentId, new Set());
    }
    this.establishmentRooms.get(establishmentId)!.add(clientId);
  }

  leaveEstablishmentRoom(clientId: string, establishmentId: string) {
    const room = this.establishmentRooms.get(establishmentId);
    if (room) {
      room.delete(clientId);
      if (room.size === 0) {
        this.establishmentRooms.delete(establishmentId);
      }
    }
  }

  notifyNewOrder(establishmentId: string, order: any) {
    this.server
      .to(`establishment:${establishmentId}`)
      .emit('newOrder', order);
  }

  notifyOrderStatusUpdate(establishmentId: string, order: any) {
    this.server
      .to(`establishment:${establishmentId}`)
      .emit('orderStatusUpdate', order);
  }
}
