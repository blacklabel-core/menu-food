interface OrderItem {
  productName: string;
  productPrice: number;
  quantity: number;
}

interface GenerateWhatsAppLinkParams {
  phone: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  notes?: string;
}

const paymentMethodLabels: Record<string, string> = {
  money: 'Dinheiro',
  card: 'Cartão na entrega',
  pix: 'PIX',
};

export const generateWhatsAppLink = ({
  phone,
  customerName,
  customerPhone,
  customerAddress,
  items,
  total,
  paymentMethod,
  notes,
}: GenerateWhatsAppLinkParams): string => {
  const cleanPhone = phone.replace(/\D/g, '');

  let message = `*Novo Pedido - Food Label*\n\n`;
  message += `*Cliente:* ${customerName}\n`;
  message += `*Telefone:* ${customerPhone}\n`;
  if (customerAddress) {
    message += `*Endereço:* ${customerAddress}\n`;
  }
  message += `\n*Itens do Pedido:*\n`;

  items.forEach((item) => {
    message += `\n• ${item.quantity}x ${item.productName}\n`;
    message += `  R$ ${item.productPrice.toFixed(2)} cada\n`;
    message += `  Subtotal: R$ ${(item.productPrice * item.quantity).toFixed(2)}\n`;
  });

  message += `\n*Total: R$ ${total.toFixed(2)}*\n`;
  message += `*Forma de Pagamento:* ${paymentMethodLabels[paymentMethod] || paymentMethod}\n`;

  if (notes) {
    message += `\n*Observações:* ${notes}\n`;
  }

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

