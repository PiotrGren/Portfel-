'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import Link from 'next/link';

interface Category {
    id: number;
    name: string;
    type: 'EXPENSE' | 'INCOME';
    user: number | null;
}

interface Props {
    categories: Category[];
    walletId: number;
}

export default function TransactionForm({ categories, walletId }: Props) {
    const router = useRouter();
    const { data: session } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        type: 'EXPENSE',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        description: '',
        is_realized: true
    });

    const filteredCategories = categories.filter(c => c.type === formData.type);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
            ...(name === 'type' ? { category: '' } : {})
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.category) {
            setError('Wybierz kategorię transakcji.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

            await api.post(`${backendUrl}/api/finances/transactions/`, {
                ...formData,
                category: parseInt(formData.category),
                wallet: walletId
            }, {
                headers: {
                    'Authorization': `Bearer ${session?.accessToken}`
                }
            });

            router.push('/dashboard');
            router.refresh();
        } catch (err: unknown) {
            console.error(err);
            setError('Wystąpił błąd podczas zapisywania transakcji.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6 md:p-8">
            <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-4">
                <h2 className="text-2xl font-bold text-zinc-100">Nowa operacja</h2>
                <Link href="/dashboard" className="text-zinc-400 hover:text-zinc-200 text-sm font-medium transition-colors">
                    Wróć do portfela
                </Link>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Typ operacji</label>
                        <select 
                            name="type" 
                            value={formData.type} 
                            onChange={handleChange}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                        >
                            <option value="EXPENSE">Wydatek</option>
                            <option value="INCOME">Przychód</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Kwota (PLN)</label>
                        <input 
                            type="number" 
                            step="0.01"
                            min="0"
                            name="amount" 
                            value={formData.amount} 
                            onChange={handleChange}
                            placeholder="0.00"
                            required
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Kategoria</label>
                        <select 
                            name="category" 
                            value={formData.category} 
                            onChange={handleChange}
                            required
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                        >
                            <option value="" disabled>Wybierz kategorię...</option>
                            {filteredCategories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Data operacji</label>
                        <input 
                            type="date" 
                            name="date" 
                            value={formData.date} 
                            onChange={handleChange}
                            required
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Krótki opis</label>
                    <input 
                        type="text" 
                        name="description" 
                        value={formData.description} 
                        onChange={handleChange}
                        placeholder="Napisz na co przeznaczono środki..."
                        required
                        maxLength={255}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                    />
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <input 
                        type="checkbox" 
                        id="is_realized"
                        name="is_realized"
                        checked={formData.is_realized}
                        onChange={handleChange}
                        className="w-5 h-5 rounded border-zinc-700 text-[#B266FF] focus:ring-[#B266FF] bg-zinc-950 accent-[#B266FF]"
                    />
                    <label htmlFor="is_realized" className="text-sm text-zinc-300">
                        Transakcja zrealizowana (od razu wpływa na saldo)
                    </label>
                </div>

                <div className="pt-6 border-t border-zinc-800 flex justify-end">
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-bold px-8 py-3 rounded-xl shadow-lg shadow-[#B266FF]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Zapisywanie...' : 'Zapisz transakcję'}
                    </button>
                </div>
            </form>
        </div>
    );
}