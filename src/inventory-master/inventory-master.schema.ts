import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class InventoryMaster {
  @Prop({ required: true, unique: true, trim: true })
  serialNumber: string;

  @Prop({ required: true, trim: true })
  itemName: string;

  @Prop({ required: true, trim: true })
  category: string;

  @Prop({ required: true, trim: true })
  invoiceNumber: string;

  @Prop({ required: true })
  purchaseDate: string;

  @Prop({ required: true })
  purchasePrice: number;

  @Prop({ required: true, trim: true })
  vendor: string;

  @Prop({ required: true, trim: true })
  warranty: string;
}

export const InventoryMasterSchema =
  SchemaFactory.createForClass(InventoryMaster);
