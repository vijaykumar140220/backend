import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { Auth, AuthSchema } from './auth/auth.schema';
import { UsersModule } from './users/users.module'; 
import { UserSchema } from './users/user.schema';
import { InventoryMasterModule } from './inventory-master/inventory-master.module';
import {
  InventoryMaster,
  InventoryMasterSchema,
} from './inventory-master/inventory-master.schema';
import { TransactionRegisterModule } from './transaction-register/transaction-register.module';
import {
  TransactionRegister,
  TransactionRegisterSchema,
} from './transaction-register/transaction-register.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost:27017/testdb',
    ),
    MongooseModule.forFeature([
      { name: 'User', schema: UserSchema },
      { name: Auth.name, schema: AuthSchema },
      { name: InventoryMaster.name, schema: InventoryMasterSchema },
      { name: TransactionRegister.name, schema: TransactionRegisterSchema },
    ]),

    JwtModule.register({
      secret: process.env.ACCESS_TOKEN_SECRET as string,
      signOptions: {
        expiresIn: '1d',
      },
    }),
    AuthModule,
    UsersModule,
    InventoryMasterModule,
    TransactionRegisterModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
