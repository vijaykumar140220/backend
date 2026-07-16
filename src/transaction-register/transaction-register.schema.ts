import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true, collection: 'transactionhistories' })
export class TransactionRegister {
  @Prop()
  date: string;

  @Prop({ trim: true })
  boxSerialNumber: string;

  @Prop({ trim: true })
  transactionType: string;

  @Prop({ trim: true })
  fromName: string;

  @Prop({ trim: true })
  fromOffice: string;

  @Prop({ trim: true })
  fromLocation: string;

  @Prop({ trim: true })
  toName: string;

  @Prop({ trim: true })
  toOffice: string;

  @Prop({ trim: true })
  toLocation: string;

  @Prop({ trim: true })
  boxStatus: string;

  @Prop({ trim: true })
  natureOfFault: string;

  @Prop({ trim: true })
  remarks: string;
}

export const TransactionRegisterSchema =
  SchemaFactory.createForClass(TransactionRegister);
