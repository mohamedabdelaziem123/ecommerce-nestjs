import { Global, Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { tokenService } from 'src/common';
import { userModel, UserRepository } from 'src/DB';
import { tokenModel } from 'src/DB/model/token.model';
import { TokenRepository } from 'src/DB/repository/token.repository';
import { createClient } from 'redis';
import { orderResolver } from '../order/order.resolver';

@Global()
@Module({
  imports: [userModel, tokenModel],
  providers: [
    UserRepository,
    tokenService,
    TokenRepository,
    JwtService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: async () => {
        const client = createClient({
          url: 'redis://localhost:6379', // or your VPS URL
        });

        client.on('error', (err) => console.error('Redis Client Error', err));

        await client.connect();
        console.log('✅ Redis connected');

        return client;
      },
    },
  ],
  exports: [
    UserRepository,
    tokenService,
    TokenRepository,
    JwtService,
    userModel,
    tokenModel,
    'REDIS_CLIENT',
  ],
})
export class GlobalAuthenticationModule {}
