import {
  Ack,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WsException,
} from '@nestjs/websockets';
import { Types } from 'mongoose';
import { Socket, type Server } from 'socket.io';
import {
  Auth,
  getAuthSocket,
  RoleEnum,
  tokenEnum,
  tokenService,
} from 'src/common';
import { IAuthSocket } from 'src/common';
import { connectedSockets } from 'src/DB';

@WebSocketGateway({ cors: { origin: '*' } })
export class RealTimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private server: Server;
  constructor(private readonly TokenService: tokenService) {}

  afterInit(server: Server) {
    console.log('real time init');
  }

  async handleConnection(client: IAuthSocket) {
    try {
      console.log('connection opened');

      const { user, decoded } = await this.TokenService.decodeToken({
        tokenType: tokenEnum.access,
        authorization: getAuthSocket(client),
      });

      const userId = user?._id.toString() as string;

      client.credentials = { user, decoded };

      const userTapes = [...(connectedSockets.get(userId) || []), client.id];

      connectedSockets.set(userId, userTapes);

      console.log(connectedSockets);
    } catch (error: any) {
      client.emit('exception', error.message || 'something went wrong');

    }
  }
  handleDisconnect(client: IAuthSocket) {
    console.log('closed session');
    const userId: string = client.credentials?.user?._id.toString() as string;

    let openedTabs = connectedSockets
      .get(userId)
      ?.filter((tab) => tab !== client.id);

    if (openedTabs?.length) {
      connectedSockets.set(userId, openedTabs);
      this.server.emit('offline_User');
      console.log(connectedSockets);
    } else {
      connectedSockets.delete(userId);
      console.log(connectedSockets);
    }
  }

  @Auth([RoleEnum.admin, RoleEnum.user])
  @SubscribeMessage('sayHi')
  handleEvent(
    @MessageBody() data: string,
    @ConnectedSocket() client: Socket,
    @Ack() ack: (response: { status: string; data: string }) => void,
  ) {
   // console.log(data);

    // client.emit('sayHi2' , 'be to fe')  
    //ack({ status: 'received', data });
  }

  changeStock(products: { productId: Types.ObjectId; stock: number }[]) {
    this.server.emit('changeStock', products);
  }
}
   