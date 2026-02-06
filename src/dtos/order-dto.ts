export interface CreateOrderItemDTO {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderDTO {
  userId: string;
  items: CreateOrderItemDTO[];
}

export interface OrderResponseDTO {
  id: string;
  userId: string;
  status: string;
  totalAmount: number;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  createdAt: Date;
}
