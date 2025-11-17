import { Injectable, Logger } from '@nestjs/common';
import type { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserNotFoundException } from '../common/exceptions/user-not-found.exception';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new user
   * @param createUserDto - User creation data
   * @returns Created user
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    this.logger.debug(`Creating user with email: ${createUserDto.email}`);

    try {
      const user = await this.prisma.user.create({
        data: createUserDto,
      });

      this.logger.log(`User created successfully with ID: ${user.id}`);
      return user;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to create user: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  /**
   * Get all users
   * @returns Array of all users
   */
  async findAll(): Promise<User[]> {
    this.logger.debug('Fetching all users');

    try {
      const users = await this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
      });

      this.logger.debug(`Found ${users.length} users`);
      return users;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to fetch users: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  /**
   * Get a user by ID
   * @param id - User ID
   * @returns User if found
   * @throws UserNotFoundException if user not found
   */
  async findOne(id: string): Promise<User> {
    this.logger.debug(`Fetching user with ID: ${id}`);

    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        this.logger.warn(`User not found with ID: ${id}`);
        throw new UserNotFoundException(id);
      }

      this.logger.debug(`User found with ID: ${id}`);
      return user;
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw error;
      }
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to fetch user: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  /**
   * Update a user by ID
   * @param id - User ID
   * @param updateUserDto - User update data
   * @returns Updated user
   * @throws UserNotFoundException if user not found
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    this.logger.debug(`Updating user with ID: ${id}`);

    // First check if user exists
    await this.findOne(id);

    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: updateUserDto,
      });

      this.logger.log(`User updated successfully with ID: ${id}`);
      return user;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to update user: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  /**
   * Delete a user by ID
   * @param id - User ID
   * @returns Deleted user
   * @throws UserNotFoundException if user not found
   */
  async remove(id: string): Promise<User> {
    this.logger.debug(`Deleting user with ID: ${id}`);

    // First check if user exists
    await this.findOne(id);

    try {
      const user = await this.prisma.user.delete({
        where: { id },
      });

      this.logger.log(`User deleted successfully with ID: ${id}`);
      return user;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to delete user: ${errorMessage}`, errorStack);
      throw error;
    }
  }
}
