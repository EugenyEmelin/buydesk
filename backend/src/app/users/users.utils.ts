import { UserWithRelations } from './types/users.types.js';
import { UserResponse } from '@buydesk/shared/domains/users/users.types.js';
import { User } from '../../generated/prisma/client.js';

export const usersUtils = {
  mapOneToResponse(user: User): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
    };
  },
  mapToResponse(users: UserWithRelations[]): UserResponse[] {
    return users.map(usersUtils.mapOneToResponse);
  },
};