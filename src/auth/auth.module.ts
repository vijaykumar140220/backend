import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { Auth, AuthSchema } from './auth.schema';

@Module({
  imports: [
    JwtModule.register({
      secret: 'mysecret123',
      signOptions: { expiresIn: '1d' },
    }),

    MongooseModule.forFeature([{ name: Auth.name, schema: AuthSchema }]),
  ],

  controllers: [AuthController],

  providers: [AuthService],
})
export class AuthModule {}
