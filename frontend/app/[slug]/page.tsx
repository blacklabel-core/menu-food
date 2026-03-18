'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { ShoppingCart, Plus, Minus, Search, MapPin, Clock, Phone, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import { API_BASE_URL } from '@/lib/constants';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/utils/format';
import CheckoutModal from '@/components/CheckoutModal';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  isActive: boolean;
  isAvailable: boolean;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  order: number;
  products: Product[];
}

interface Establishment {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  phone?: string;
  address?: string;
  openingHours?: string;
  isActive: boolean;
  acceptingOrders: boolean;
  categories: Category[];
}

export default function MenuPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [establishment, setEstablishment] = useState<Establishment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { items, addItem, updateQuantity, getTotal } = useCartStore();

  useEffect(() => {
    loadEstablishment();
  }, [slug]);

  const loadEstablishment = async () => {
    try {
      const response = await api.get(`/establishments/slug/${slug}`);
      setEstablishment(response.data);
    } catch (err) {
      console.error('Erro ao carregar estabelecimento:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      productName: product.name,
      productPrice: product.price,
      productImage: product.image,
    });
  };

  const getItemQuantity = (productName: string) => {
    return items.find((item) => item.productName === productName)?.quantity || 0;
  };

  const filteredCategories = establishment?.categories.map(category => ({
    ...category,
    products: category.products.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.products.length > 0) || [];

  const displayCategories = selectedCategory
    ? filteredCategories.filter(cat => cat.id === selectedCategory)
    : filteredCategories;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Erro ao carregar
          </h1>
          <p className="text-gray-600 mb-4">Não foi possível carregar o cardápio</p>
          <button
            onClick={() => { setError(false); setLoading(true); loadEstablishment(); }}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!establishment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Estabelecimento não encontrado
          </h1>
          <p className="text-gray-600">Verifique se o link está correto</p>
        </div>
      </div>
    );
  }

  if (!establishment.acceptingOrders) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md p-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <Clock className="mx-auto text-orange-500 mb-4" size={64} />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {establishment.name}
            </h1>
            <p className="text-gray-600 mb-4">
              No momento não estamos aceitando pedidos
            </p>
            {establishment.openingHours && (
              <div className="text-sm text-gray-500">
                <p className="font-medium mb-1">Horário de funcionamento:</p>
                <p>{establishment.openingHours}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="container-custom py-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {establishment.logo && (
              <div className="w-24 h-24 bg-white rounded-lg overflow-hidden shadow-lg flex-shrink-0">
                <Image
                  src={`${API_BASE_URL}${establishment.logo}`}
                  alt={establishment.name}
                  width={96}
                  height={96}
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                {establishment.name}
              </h1>
              {establishment.description && (
                <p className="text-primary-100 mb-4 text-lg">
                  {establishment.description}
                </p>
              )}
              
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                {establishment.address && (
                  <div className="flex items-start gap-2">
                    <MapPin size={18} className="flex-shrink-0 mt-0.5" />
                    <span className="text-primary-100">{establishment.address}</span>
                  </div>
                )}
                {establishment.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={18} />
                    <span className="text-primary-100">{establishment.phone}</span>
                  </div>
                )}
                {establishment.openingHours && (
                  <div className="flex items-start gap-2">
                    <Clock size={18} className="flex-shrink-0 mt-0.5" />
                    <span className="text-primary-100">{establishment.openingHours}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="container-custom py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === null
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todas
              </button>
              {establishment.categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {items.length > 0 && (
              <button
                onClick={() => setShowCheckout(true)}
                className="md:hidden flex items-center justify-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold"
              >
                <ShoppingCart size={20} />
                <span>({items.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="container-custom py-8">
        {displayCategories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Search className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">
              {searchQuery
                ? 'Nenhum produto encontrado'
                : 'Nenhum produto disponível no momento'}
            </p>
          </div>
        ) : (
          displayCategories.map((category) => (
            <section key={category.id} className="mb-12">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {category.name}
                </h2>
                {category.description && (
                  <p className="text-gray-600 mt-1">{category.description}</p>
                )}
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.products.map((product) => {
                  const quantity = getItemQuantity(product.name);
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 group"
                    >
                      {product.image ? (
                        <div className="relative h-48 bg-gray-100 overflow-hidden">
                          <Image
                            src={`${API_BASE_URL}${product.image}`}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                          <span className="text-4xl font-bold text-primary-600 opacity-20">
                            {product.name[0]}
                          </span>
                        </div>
                      )}
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                            {product.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-primary-600">
                            {formatCurrency(product.price)}
                          </span>
                          {quantity === 0 ? (
                            <button
                              onClick={() => handleAddToCart(product)}
                              className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold shadow-md hover:shadow-lg"
                            >
                              <Plus size={18} />
                              Adicionar
                            </button>
                          ) : (
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() =>
                                  updateQuantity(product.name, quantity - 1)
                                }
                                className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                              >
                                <Minus size={18} />
                              </button>
                              <span className="font-bold text-lg w-8 text-center">
                                {quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(product.name, quantity + 1)
                                }
                                className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                              >
                                <Plus size={18} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {items.length > 0 && !showCheckout && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-primary-600 shadow-2xl z-50 p-4 md:p-6">
          <div className="container-custom flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {items.length} {items.length === 1 ? 'item' : 'itens'} no carrinho
              </p>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">
                {formatCurrency(getTotal())}
              </p>
            </div>
            <button
              onClick={() => setShowCheckout(true)}
              className="flex items-center gap-3 px-6 md:px-8 py-3 md:py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all font-bold text-lg shadow-lg hover:shadow-xl"
            >
              <ShoppingCart size={24} />
              Finalizar Pedido
            </button>
          </div>
        </div>
      )}

      {showCheckout && (
        <CheckoutModal
          establishment={establishment}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
}
