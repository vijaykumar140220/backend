import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { JwtService } from '@nestjs/jwt';

import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';

import { Auth, AuthDocument } from './auth.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Auth.name)
    private authModel: Model<AuthDocument>,

    private jwtService: JwtService,
  ) {}

  // ================= REGISTER =================

  async register(body: any) {
    try {
      const { name, email, password, role } = body;

      // CHECK EMAIL EXISTS
      const existingUser = await this.authModel.findOne({ email });

      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }

      // HASH PASSWORD
      const hashedPassword = await bcrypt.hash(password, 10);

      // CREATE USER
      const user = await this.authModel.create({
        name,
        email,
        password: hashedPassword,
        role: role || 'user',
      });

      // SEND EMAIL
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Account Created Successfully',
        html: `
          <h2>Welcome ${name}</h2>

          <p>Your account has been created successfully.</p>

          <p><b>Email:</b> ${email}</p>

          <p><b>Role:</b> ${user.role}</p>

          <p>Thank you for registering.</p>
        `,
      });

      return {
        success: true,
        message: 'User registered successfully',

        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  // ================= LOGIN =================

  async login(body: any) {
    try {
      const { email, password } = body;

      const user = await this.authModel.findOne({ email });

      if (!user) {
        throw new UnauthorizedException('Invalid Email');
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        throw new UnauthorizedException('Invalid Password');
      }

      const token = this.jwtService.sign({
        id: user._id,
        email: user.email,
        role: user.role,
      });

      return {
        success: true,
        message: 'Login Successful',

        access_token: token,

        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  // ================= GET ALL USERS =================

  async getUsers() {
    return this.authModel.find().select('-password');
  }

  // ================= GET USER BY ID =================

  async getUserById(id: string) {
    const user = await this.authModel.findById(id).select('-password');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // ================= DELETE USER =================

  async deleteUser(id: string) {
    const user = await this.authModel.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.authModel.findByIdAndDelete(id);

    return {
      success: true,
      message: 'User deleted successfully',
    };
  }

  // ================= UPDATE USER =================

  async updateUser(id: string, body: any) {
    const { name, email, role } = body;

    const existingUser = await this.authModel.findOne({
      email,
      _id: { $ne: id },
    });

    if (existingUser) {
      throw new BadRequestException(
        'Email already used by another user',
      );
    }

    const updatedUser = await this.authModel.findByIdAndUpdate(
      id,
      {
        name,
        email,
        role,
      },
      {
        new: true,
      },
    );

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return {
      success: true,
      message: 'User updated successfully',

      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    };
  }
}