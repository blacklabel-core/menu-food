'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, ShoppingBag, Send, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/utils/format';
import { generateWhatsAppLink } from '@/utils/whatsapp';
import api from '@/lib/api';
import { SUCCESS_REDIRECT_DELAY } from '@/lib/constants';

interface Establishment {
  id: string;
  name: string;
  phone?: string;
}

interface CheckoutModalProps {
  establishment: Establishment;
  onClose: () => void;
}

const checkoutSchema = z.object({
  customerName: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  customerPhone: z.string().min(10, 'Telefone inválido'),
  customerAddress: z.string().optional(),
  paymentMethod: z.enum(['money', 'card', 'pix']),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutModal({
  establishment,
  onClose,
}: CheckoutModalProps) {
  const { items, getTotal, clearCart, updateQuantity, removeItem } =
    useCartStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
  });

  const onSubmit = async (data: CheckoutForm) => {
    try {
      setLoading(true);

      const orderData = {
        establishmentId: establishment.id,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
        items: items.map((item) => ({
          productName: item.productName,
          productPrice: item.productPrice,
          quantity: item.quantity,
          productImage: item.productImage,
        })),
      };

      await api.post('/orders', orderData);

      if (establishment.phone) {
        const whatsappLink = generateWhatsAppLink({
          phone: establishment.phone,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerAddress: data.customerAddress,
          items,
          total: getTotal(),
          paymentMethod: data.paymentMethod,
          notes: data.notes,
        });

        window.open(whatsappLink, '_blank');
      }

      setSuccess(true);
      clearCart();

      setTimeout(() => {
        onClose();
      }, SUCCESS_REDIRECT_DELAY);
    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      alert('Erro ao criar pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="text-green-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Pedido Enviado!
          </h2>
          <p className="text-gray-600">
            Seu pedido foi enviado com sucesso. O estabelecimento receberá a
            notificação.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-2xl w-full my-8">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Finalizar Pedido</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Itens do Pedido</h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.productName}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.productName}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(item.productPrice)} x {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(item.productPrice * item.quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(item.productName)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-primary-600">
                  {formatCurrency(getTotal())}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Seu Nome *
              </label>
              <input
                {...register('customerName')}
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Digite seu nome"
              />
              {errors.customerName && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.customerName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone *
              </label>
              <input
                {...register('customerPhone')}
                type="tel"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="(11) 99999-9999"
              />
              {errors.customerPhone && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.customerPhone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Endereço de Entrega
              </label>
              <textarea
                {...register('customerAddress')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Rua, número, complemento, bairro"
                rows={2}
              />
              {errors.customerAddress && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.customerAddress.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Forma de Pagamento *
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    {...register('paymentMethod')}
                    type="radio"
                    value="money"
                    className="text-primary-600"
                  />
                  <span>Dinheiro</span>
                </label>
                <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    {...register('paymentMethod')}
                    type="radio"
                    value="card"
                    className="text-primary-600"
                  />
                  <span>Cartão na entrega</span>
                </label>
                <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    {...register('paymentMethod')}
                    type="radio"
                    value="pix"
                    className="text-primary-600"
                  />
                  <span>PIX</span>
                </label>
              </div>
              {errors.paymentMethod && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.paymentMethod.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observações
              </label>
              <textarea
                {...register('notes')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Alguma observação sobre seu pedido?"
                rows={2}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50"
            >
              <Send size={20} />
              {loading ? 'Enviando...' : 'Enviar Pedido'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

