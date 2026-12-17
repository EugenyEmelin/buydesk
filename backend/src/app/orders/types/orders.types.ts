import {
  Order,
  Product,
  User,
} from '../../../generated/prisma/client.js';

export interface OrderWithRelations extends Order {
  products: Product[];
  user: User;
}
