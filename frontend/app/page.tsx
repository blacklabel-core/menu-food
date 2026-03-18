import Link from 'next/link';
import { Store, LogIn } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      <div className="container-custom py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Food Label
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Sistema de cardápio digital para seu estabelecimento
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-lg font-semibold"
            >
              <Store size={24} />
              Painel do Lojista
            </Link>

            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 border-2 border-primary-600 rounded-lg hover:bg-primary-50 transition-colors text-lg font-semibold"
            >
              <LogIn size={24} />
              Login
            </Link>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Fácil de usar
              </h3>
              <p className="text-gray-600">
                Interface intuitiva para gerenciar seus produtos e pedidos
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tempo real
              </h3>
              <p className="text-gray-600">
                Receba notificações instantâneas de novos pedidos
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                WhatsApp integrado
              </h3>
              <p className="text-gray-600">
                Pedidos enviados direto para seu WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

