'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import Link from 'next/link';
import { FaArrowLeft, FaSync, FaTrash } from 'react-icons/fa';

interface Category {
    id: number;
    name: string;
    type: 'EXPENSE' | 'INCOME';
}

interface RecurringPlan {
    id: number;
    amount: string;
    type: 'EXPENSE' | 'INCOME';
    frequency: string;
    start_date: string;
    end_date: string | null;
    description: string;
    category: number;
}

interface Props {
    initialPlans: RecurringPlan[];
    categories: Category[];
    currency: string;
}

export default function RecurringManager({ initialPlans, categories, currency }: Props) {
    const router = useRouter();
    const { data: session } = useSession();
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        type: 'EXPENSE',
        amount: '',
        frequency: 'MONTHLY',
        start_date: new Date().toISOString().split('T')[0],
        has_end_date: false,
        end_date: '',
        description: '',
        category: ''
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

    const handleAddPlan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.category) return setError('Wybierz kategorię.');

        setIsLoading(true);
        setError(null);

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            const payload = {
                category: parseInt(formData.category),
                amount: formData.amount,
                type: formData.type,
                frequency: formData.frequency,
                start_date: formData.start_date,
                end_date: formData.has_end_date ? formData.end_date : null,
                description: formData.description
            };

            await api.post(`${backendUrl}/api/finances/recurring/`, payload, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });

            setFormData(prev => ({ ...prev, amount: '', description: '', has_end_date: false, end_date: '' }));
            router.refresh();
        } catch (err) {
            console.error(err);
            setError('Wystąpił błąd podczas dodawania planu.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeletePlan = async (id: number) => {
        if (!confirm('Czy na pewno chcesz usunąć/anulować ten plan?')) return;

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            await api.delete(`${backendUrl}/api/finances/recurring/${id}/`, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });
            
            router.refresh();
        } catch (err: unknown) {
            console.error(err);
            const errorObj = err as { response?: { status?: number } };
            if (errorObj.response?.status === 404 || errorObj.response?.status === 405) {
                setError('Usuwanie nie powiodło się. Upewnij się, że backend obsługuje tę operację.');
            } else {
                setError('Wystąpił błąd podczas usuwania planu.');
            }
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900 rounded-3xl p-6 md:p-8 border border-zinc-800 shadow-xl">
                <div>
                    <Link href="/dashboard" className="text-zinc-400 hover:text-[#B266FF] flex items-center gap-2 mb-2 text-sm transition-colors">
                        <FaArrowLeft /> Wróć do panelu
                    </Link>
                    <h1 className="text-3xl font-bold text-zinc-100">Subskrypcje i Raty</h1>
                    <p className="text-zinc-400 mt-1">Zarządzaj stałymi opłatami i cyklicznymi wpływami.</p>
                </div>
            </header>

            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6">
                        <h2 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
                            <FaSync className="text-[#B266FF]" /> Nowy plan
                        </h2>
                        
                        <form onSubmit={handleAddPlan} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-zinc-400">Typ</label>
                                    <select name="type" value={formData.type} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 focus:outline-none focus:border-[#B266FF]">
                                        <option value="EXPENSE">Wydatek</option>
                                        <option value="INCOME">Przychód</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-zinc-400">Cykl</label>
                                    <select name="frequency" value={formData.frequency} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 focus:outline-none focus:border-[#B266FF]">
                                        <option value="MONTHLY">Miesięcznie</option>
                                        <option value="WEEKLY">Tygodniowo</option>
                                        <option value="YEARLY">Rocznie</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">Kwota</label>
                                <input type="number" step="0.01" min="0" name="amount" value={formData.amount} onChange={handleChange} required placeholder="0.00" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">Kategoria</label>
                                <select name="category" value={formData.category} onChange={handleChange} required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]">
                                    <option value="" disabled>Wybierz...</option>
                                    {filteredCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">Opis (np. Netflix)</label>
                                <input type="text" name="description" value={formData.description} onChange={handleChange} required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-zinc-400">Data rozpoczęcia</label>
                                <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]" />
                            </div>

                            <div className="flex items-center gap-3 pt-2 pb-2">
                                <input type="checkbox" id="has_end_date" name="has_end_date" checked={formData.has_end_date} onChange={handleChange} className="w-4 h-4 rounded border-zinc-700 text-[#B266FF] bg-zinc-950 accent-[#B266FF]" />
                                <label htmlFor="has_end_date" className="text-sm text-zinc-300">Zakończenie (np. dla rat)</label>
                            </div>

                            {formData.has_end_date && (
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-zinc-400">Data zakończenia</label>
                                    <input type="date" name="end_date" value={formData.end_date} onChange={handleChange} required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]" />
                                </div>
                            )}

                            <button type="submit" disabled={isLoading} className="w-full bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-bold px-4 py-3 rounded-xl transition-all disabled:opacity-50 mt-2">
                                {isLoading ? 'Zapisywanie...' : 'Dodaj plan'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6">
                        <h2 className="text-xl font-bold text-zinc-100 mb-6">Aktywne plany</h2>
                        {initialPlans.length === 0 ? (
                            <p className="text-zinc-500 text-center py-8">Brak zdefiniowanych planów cyklicznych.</p>
                        ) : (
                            <div className="space-y-3">
                                {initialPlans.map(plan => (
                                    <div key={plan.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800 gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-medium text-zinc-100 text-lg">{plan.description}</p>
                                                <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md">
                                                    {plan.frequency === 'MONTHLY' ? 'Co miesiąc' : plan.frequency === 'WEEKLY' ? 'Co tydzień' : 'Co rok'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-zinc-400">
                                                Start: {new Date(plan.start_date).toLocaleDateString('pl-PL')}
                                                {plan.end_date && ` • Koniec: ${new Date(plan.end_date).toLocaleDateString('pl-PL')}`}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-4 sm:min-w-[120px]">
                                            <p className={`font-bold whitespace-nowrap ${plan.type === 'INCOME' ? 'text-green-400' : 'text-zinc-100'}`}>
                                                {plan.type === 'INCOME' ? '+' : '-'}{plan.amount} {currency}
                                            </p>
                                            <button 
                                                onClick={() => handleDeletePlan(plan.id)}
                                                className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-400/10 transition-colors"
                                                title="Anuluj plan"
                                            >
                                                <FaTrash size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}