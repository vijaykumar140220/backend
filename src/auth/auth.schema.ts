import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuthDocument = Auth & Document;

@Schema({ timestamps: true })
export class Auth {
  @Prop({ required: true })
  name: string;

  @Prop()
  employeeId: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  mobile: string;

  @Prop()
  department: string;

  @Prop()
  designation: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    required: true,
    enum: ['admin', 'user'],
    default: 'user',
  })
  role: string;
}

export const AuthSchema = SchemaFactory.createForClass(Auth);
