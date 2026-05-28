'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import { FaWallet } from 'react-icons/fa';

export default function WalletInitForm() {
    const router = useRouter();
    const { data: session } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [balance, setBalance] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

            await api.post(`${backendUrl}/api/finances/wallet/`, {
                current_balance: parseFloat(balance)
            }, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });
            // Dodajemy ciastko, aby aplikacja wiedziała, że onboarding został zakończony
            document.cookie = "wallet_initialized=true; path=/; max-age=31536000";
            // Po sukcesie odświeżamy stronę, co wymusi ponowne załadowanie Dashboardu
            router.refresh();
        } catch (err) {
            console.error(err);
            setError('Wystąpił błąd podczas inicjalizacji portfela.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="bg-zinc-900 p-8 md:p-12 rounded-3xl border border-zinc-800 shadow-2xl max-w-lg w-full text-center">
                <div className="w-20 h-20 bg-[#B266FF]/10 text-[#B266FF] rounded-full flex items-center justify-center mx-auto mb-6">
                    <FaWallet size={36} />
                </div>
                <h2 className="text-3xl font-bold text-zinc-100 mb-4">Witaj w Portfel+!</h2>
                <p className="text-zinc-400 mb-8">
                    Wygląda na to, że jesteś tu po raz pierwszy. Aby aplikacja mogła poprawnie analizować Twoje finanse, podaj początkowy stan swojego konta.
                </p>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6 text-left">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Początkowe saldo</label>
                        <input
                            type="number"
                            step="0.01"
                            value={balance}
                            onChange={(e) => setBalance(e.target.value)}
                            placeholder="np. 2500.00"
                            required
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors text-lg"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-bold px-4 py-4 rounded-xl shadow-lg shadow-[#B266FF]/20 transition-all disabled:opacity-50 text-lg"
                    >
                        {isLoading ? 'Inicjalizacja...' : 'Rozpocznij korzystanie'}
                    </button>
                </form>
            </div>
        </div>
    );
}