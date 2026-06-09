import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module'; 

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/testdb',
    ),

    JwtModule.register({
      secret: process.env.ACCESS_TOKEN_SECRET as string,
      signOptions: {
        expiresIn: '1d',
      },
    }),
    AuthModule,
    UsersModule, 
  ],
})
export class AppModule {}