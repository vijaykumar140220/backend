import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  TransactionRegister,
  TransactionRegisterSchema,
} from './transaction-register.schema';
import { TransactionRegisterController } from './transaction-register.controller';
import { TransactionRegisterService } from './transaction-register.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TransactionRegister.name, schema: TransactionRegisterSchema },
    ]),
  ],
  controllers: [TransactionRegisterController],
  providers: [TransactionRegisterService],
})
export class TransactionRegisterModule {}
