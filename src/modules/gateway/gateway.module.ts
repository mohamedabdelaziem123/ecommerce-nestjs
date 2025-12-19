import { Module } from '@nestjs/common';
import { RealTimeGateway } from './gateway';

@Module({
  imports: [],
  controllers: [],
  providers: [RealTimeGateway],
  exports:[RealTimeGateway]
})
export class GatewayModule {}
