'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Edit2, Trash2, Package, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '@/lib/api';

interface Category {
  id: string;
  name: string;
  description?: string;
  order: number;
  isActive: boolean;
  products: Product[];
}

interface Product {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
  isAvailable: boolean;
}

interface Establishment {
  id: string;
  name: string;
  slug: string;
  description?: string;
  phone?: string;
  address?: string;
  openingHours?: string;
  isActive: boolean;
  acceptingOrders: boolean;
  categories: Category[];
}

export default function EstablishmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [establishment, setEstablishment] = useState<Establishment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEstablishment();
  }, [id]);

  const loadEstablishment = async () => {
    try {
      const response = await api.get(`/establishments/${id}`);
      setEstablishment(response.data);
    } catch (error) {
      console.error('Erro ao carregar estabelecimento:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAcceptingOrders = async () => {
    if (!establishment) return;
    try {
      await api.patch(`/establishments/${id}`, {
        acceptingOrders: !establishment.acceptingOrders,
      });
      setEstablishment({
        ...establishment,
        acceptingOrders: !establishment.acceptingOrders,
      });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;
    try {
      await api.delete(`/categories/${categoryId}`);
      loadEstablishment();
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  if (!establishment) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Estabelecimento não encontrado
        </h2>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4"
        >
          <ArrowLeft size={20} />
          Voltar
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{establishment.name}</h1>
            <p className="text-gray-600 mt-1">/{establishment.slug}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleAcceptingOrders}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                establishment.acceptingOrders
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              }`}
            >
              {establishment.acceptingOrders ? (
                <>
                  <ToggleRight size={20} />
                  Aceitando Pedidos
                </>
              ) : (
                <>
                  <ToggleLeft size={20} />
                  Pausado
                </>
              )}
            </button>
            <Link
              href={`/${establishment.slug}`}
              target="_blank"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Ver Cardápio
            </Link>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Tag size={24} />
              Categorias
            </h2>
            <Link
              href={`/dashboard/establishments/${id}/categories/new`}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
            >
              <Plus size={16} />
              Nova Categoria
            </Link>
          </div>

          {establishment.categories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-2">Nenhuma categoria criada</p>
              <p className="text-sm">Crie categorias para organizar seus produtos</p>
            </div>
          ) : (
            <div className="space-y-2">
              {establishment.categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{category.name}</p>
                    <p className="text-sm text-gray-600">
                      {category.products.length} produto(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/establishments/${id}/products?categoryId=${category.id}`}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Gerenciar produtos"
                    >
                      <Package size={18} />
                    </Link>
                    <button
                      onClick={() => deleteCategory(category.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Informações</h2>
          <div className="space-y-3">
            {establishment.description && (
              <div>
                <p className="text-sm font-medium text-gray-700">Descrição</p>
                <p className="text-gray-900">{establishment.description}</p>
              </div>
            )}
            {establishment.phone && (
              <div>
                <p className="text-sm font-medium text-gray-700">Telefone</p>
                <p className="text-gray-900">{establishment.phone}</p>
              </div>
            )}
            {establishment.address && (
              <div>
                <p className="text-sm font-medium text-gray-700">Endereço</p>
                <p className="text-gray-900">{establishment.address}</p>
              </div>
            )}
            {establishment.openingHours && (
              <div>
                <p className="text-sm font-medium text-gray-700">Horário de Funcionamento</p>
                <p className="text-gray-900">{establishment.openingHours}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

