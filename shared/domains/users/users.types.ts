import { OrderResponse } from '../orders/orders.types.js'

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  address: string;
  orders?: OrderResponse[];
}
