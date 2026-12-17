import { Order, User } from '../../../generated/prisma/client.js';

export interface UserWithRelations extends User {
  orders: Order[];
}
