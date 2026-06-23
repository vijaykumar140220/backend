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

  async register(body: any) {
    try {
      const {
        fullName,
        name,
        employeeId,
        email,
        mobile,
        department,
        designation,
        password,
        role,
      } = body;
      const normalizedRole = String(role || 'user').toLowerCase();
      const displayName = fullName || name;

      const existingUser = await this.authModel.findOne({ email });

      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await this.authModel.create({
        name: displayName,
        employeeId,
        email,
        mobile,
        department,
        designation,
        password: hashedPassword,
        role: normalizedRole,
      });

      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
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
            <h2>Welcome ${displayName}</h2>

            <p>Your account has been created successfully.</p>

            <p><b>Email:</b> ${email}</p>

            <p><b>Role:</b> ${user.role}</p>

            <p>Thank you for registering.</p>
          `,
        });
      }

      return {
        success: true,
        message: 'User registered successfully',

        user: {
          _id: user._id,
          name: user.name,
          employeeId: user.employeeId,
          email: user.email,
          mobile: user.mobile,
          department: user.department,
          designation: user.designation,
          role: user.role,
        },
      };
    } catch (error) {
      throw error;
    }
  }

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

  async getUsers() {
    return this.authModel.find().select('-password');
  }

  async getUserById(id: string) {
    const user = await this.authModel.findById(id).select('-password');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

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

  async updateUser(id: string, body: any) {
    if (
      body?.changePasswordOnly ||
      body?.currentPassword ||
      body?.newPassword ||
      body?.confirmPassword
    ) {
      return this.changePassword(id, body);
    }

    const { fullName, name, employeeId, email, mobile, department, designation, role } = body;
    const displayName = fullName || name;

    const existingUser = await this.authModel.findOne({
      email,
      _id: { $ne: id },
    });

    if (existingUser) {
      throw new BadRequestException('Email already used by another user');
    }

    const updatedUser = await this.authModel.findByIdAndUpdate(
      id,
      {
        name: displayName,
        employeeId,
        email,
        mobile,
        department,
        designation,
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
        employeeId: updatedUser.employeeId,
        email: updatedUser.email,
        mobile: updatedUser.mobile,
        department: updatedUser.department,
        designation: updatedUser.designation,
        role: updatedUser.role,
      },
    };
  }

  async changePassword(id: string, body: any) {
    const { currentPassword, newPassword, confirmPassword } = body;
    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[*@!#%&()^~{}]).{8,}$/;

    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new BadRequestException('Current password, new password and confirm password are required');
    }

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    if (!strongPassword.test(newPassword)) {
      throw new BadRequestException(
        'Use 8+ chars with uppercase, lowercase, number and special character',
      );
    }

    const user = await this.authModel.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return {
      success: true,
      message: 'Password changed successfully',
    };
  }

  async adminResetPassword(id: string, body: any) {
    const { newPassword, confirmPassword } = body;
    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[*@!#%&()^~{}]).{8,}$/;

    if (!newPassword || !confirmPassword) {
      throw new BadRequestException('New password and confirm password are required');
    }

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    if (!strongPassword.test(newPassword)) {
      throw new BadRequestException(
        'Use 8+ chars with uppercase, lowercase, number and special character',
      );
    }

    const user = await this.authModel.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return {
      success: true,
      message: 'Password reset successfully',
    };
  }
}
