export interface UpdateOrderProductParams {
  productId: string;
  count: number;
}

export interface UpdateOrderParams {
  total?: string;
  products: UpdateOrderProductParams[];
  userId?: string;
}

export interface OrderProductResponse {
  id: string;
  name: string;
  description: string;
  price: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderUserResponse {
  id: string;
  name: string;
  email: string;
}

export interface OrderResponse {
  id: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user: OrderUserResponse;
  products?: OrderProductResponse[];
}