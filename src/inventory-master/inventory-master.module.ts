import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  InventoryMaster,
  InventoryMasterSchema,
} from './inventory-master.schema';
import { InventoryMasterController } from './inventory-master.controller';
import { InventoryMasterService } from './inventory-master.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InventoryMaster.name, schema: InventoryMasterSchema },
    ]),
  ],
  controllers: [InventoryMasterController],
  providers: [InventoryMasterService],
})
export class InventoryMasterModule {}
