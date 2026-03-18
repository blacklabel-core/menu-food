'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Plus, Trash2, Upload, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '@/lib/api';
import { API_BASE_URL } from '@/lib/constants';
import { formatCurrency } from '@/utils/format';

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
}

export default function ProductsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const establishmentId = params.id as string;
  const categoryId = searchParams.get('categoryId') || '';
  
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (categoryId) {
      loadProducts();
      loadCategory();
    }
  }, [categoryId]);

  const loadCategory = async () => {
    try {
      const response = await api.get(`/categories/${categoryId}`);
      setCategory(response.data);
    } catch (error) {
      console.error('Erro ao carregar categoria:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await api.get(`/products?categoryId=${categoryId}`);
      setProducts(response.data);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailable = async (productId: string, isAvailable: boolean) => {
    try {
      setProducts(products.map(p => 
        p.id === productId ? { ...p, isAvailable: !isAvailable } : p
      ));
      
      await api.patch(`/products/${productId}`, { isAvailable: !isAvailable });
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      loadProducts();
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    try {
      await api.delete(`/products/${productId}`);
      loadProducts();
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  if (!categoryId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Selecione uma categoria para gerenciar produtos</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4"
        >
          <ArrowLeft size={20} />
          Voltar
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Produtos - {category?.name}
            </h1>
            <p className="text-gray-600 mt-1">Gerencie os produtos desta categoria</p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            Novo Produto
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Carregando produtos...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-600 mb-4">Nenhum produto cadastrado</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            Criar Primeiro Produto
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              {product.image ? (
                <div className="relative h-48 bg-gray-100">
                  <Image
                    src={`${API_BASE_URL}${product.image}`}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-48 bg-gray-100 flex items-center justify-center">
                  <Upload className="text-gray-400" size={48} />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                  <button
                    onClick={() => toggleAvailable(product.id, product.isAvailable)}
                    className={`p-1 rounded ${
                      product.isAvailable
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    {product.isAvailable ? (
                      <ToggleRight size={24} />
                    ) : (
                      <ToggleLeft size={24} />
                    )}
                  </button>
                </div>
                {product.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {product.description}
                  </p>
                )}
                <p className="text-xl font-bold text-primary-600 mb-3">
                  {formatCurrency(product.price)}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                  >
                    <Trash2 size={16} />
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ProductModal
          categoryId={categoryId}
          product={editingProduct}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            loadProducts();
          }}
        />
      )}
    </div>
  );
}

interface ProductModalProps {
  categoryId: string;
  product: Product | null;
  onClose: () => void;
  onSuccess: () => void;
}

function ProductModal({ categoryId, product, onClose, onSuccess }: ProductModalProps) {
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price || 0);
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');

      let imageUrl = product?.image;

      if (image) {
        const formData = new FormData();
        formData.append('file', image);
        const uploadResponse = await api.post('/upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        imageUrl = uploadResponse.data.url;
      }

      const productData = {
        name,
        description,
        price,
        categoryId,
      };

      if (product) {
        await api.patch(`/products/${product.id}`, productData);
      } else {
        const response = await api.post('/products', productData);
        if (imageUrl && response.data.id) {
          await api.patch(`/products/${response.data.id}`, { image: imageUrl });
        }
      }

      onSuccess();
    } catch (err) {
      const message = (err as any).response?.data?.message;
      setError(message || 'Erro ao salvar produto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {product ? 'Editar Produto' : 'Novo Produto'}
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Nome do produto"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Descreva o produto"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Preço *
            </label>
            <input
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              type="number"
              step="0.01"
              min="0"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Imagem
            </label>
            <input
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              type="file"
              accept="image/*"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

