'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Store, Plus, ExternalLink, Settings } from 'lucide-react';
import api from '@/lib/api';

interface Establishment {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  isActive: boolean;
  acceptingOrders: boolean;
}

export default function DashboardPage() {
  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEstablishments();
  }, []);

  const loadEstablishments = async () => {
    try {
      const response = await api.get('/establishments');
      setEstablishments(response.data);
    } catch (error) {
      console.error('Erro ao carregar estabelecimentos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meus Estabelecimentos</h1>
          <p className="text-gray-600 mt-1">Gerencie seus estabelecimentos</p>
        </div>
        <Link
          href="/dashboard/establishments/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Novo Estabelecimento
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Carregando...</p>
        </div>
      ) : establishments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Store className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nenhum estabelecimento cadastrado
          </h3>
          <p className="text-gray-600 mb-4">
            Comece criando seu primeiro estabelecimento
          </p>
          <Link
            href="/dashboard/establishments/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            Criar Estabelecimento
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {establishments.map((establishment) => (
            <div
              key={establishment.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {establishment.name}
                  </h3>
                  <p className="text-sm text-gray-500">/{establishment.slug}</p>
                </div>
                <div className="flex gap-2">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${
                      establishment.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {establishment.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${
                      establishment.acceptingOrders
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {establishment.acceptingOrders ? 'Aceitando' : 'Pausado'}
                  </span>
                </div>
              </div>

              {establishment.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {establishment.description}
                </p>
              )}

              <div className="flex gap-2">
                <Link
                  href={`/dashboard/establishments/${establishment.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                >
                  <Settings size={16} />
                  Gerenciar
                </Link>
                <Link
                  href={`/${establishment.slug}`}
                  target="_blank"
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                >
                  <ExternalLink size={16} />
                  Ver Cardápio
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

