'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import Link from 'next/link';
import { FaTrash, FaArrowLeft, FaPlus } from 'react-icons/fa';

interface Category {
    id: number;
    name: string;
    type: 'EXPENSE' | 'INCOME';
    user: number | null;
}

interface Props {
    initialCategories: Category[];
}

export default function CategoryManager({ initialCategories }: Props) {
    const router = useRouter();
    const { data: session } = useSession();
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        type: 'EXPENSE' as 'EXPENSE' | 'INCOME'
    });

    const customCategories = initialCategories.filter(c => c.user !== null);
    const defaultCategories = initialCategories.filter(c => c.user === null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        setIsLoading(true);
        setError(null);

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            await api.post(`${backendUrl}/api/finances/categories/`, formData, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });

            setFormData({ name: '', type: 'EXPENSE' });
            router.refresh();
        } catch (err) {
            console.error(err);
            setError('Wystąpił błąd podczas dodawania kategorii.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteCategory = async (id: number) => {
        if (!confirm('Czy na pewno chcesz usunąć tę kategorię? Przypisane do niej transakcje mogą utracić powiązanie.')) return;

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            await api.delete(`${backendUrl}/api/finances/categories/${id}/`, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });
            
            router.refresh();
        } catch (err: unknown) {
            console.error(err);
            const error = err as { response?: { status?: number } };
            if (error.response?.status === 404 || error.response?.status === 405) {
                setError('Usuwanie nie powiodlo sie. Backend nie obsluguje jeszcze tej operacji.');
            } else {
                setError('Wystapil blad podczas usuwania kategorii.');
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
                    <h1 className="text-3xl font-bold text-zinc-100">Zarządzanie kategoriami</h1>
                    <p className="text-zinc-400 mt-1">Dodawaj własne kategorie, aby lepiej organizować swoje finanse.</p>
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
                            <FaPlus className="text-[#B266FF]" /> Nowa kategoria
                        </h2>
                        
                        <form onSubmit={handleAddCategory} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-400">Typ</label>
                                <select 
                                    name="type" 
                                    value={formData.type} 
                                    onChange={handleChange}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]"
                                >
                                    <option value="EXPENSE">Wydatki</option>
                                    <option value="INCOME">Przychody</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-400">Nazwa kategorii</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    value={formData.name} 
                                    onChange={handleChange}
                                    required
                                    placeholder="np. Jedzenie na mieście"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF]"
                                />
                            </div>
                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-bold px-4 py-3 rounded-xl transition-all disabled:opacity-50 mt-2"
                            >
                                {isLoading ? 'Dodawanie...' : 'Dodaj kategorię'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6">
                        <h2 className="text-xl font-bold text-zinc-100 mb-6">Twoje własne kategorie</h2>
                        {customCategories.length === 0 ? (
                            <p className="text-zinc-500 text-center py-8">Nie dodałeś jeszcze żadnych własnych kategorii.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {customCategories.map(cat => (
                                    <div key={cat.id} className="flex items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                                        <div>
                                            <p className="font-medium text-zinc-200">{cat.name}</p>
                                            <p className={`text-xs ${cat.type === 'INCOME' ? 'text-green-400' : 'text-red-400'}`}>
                                                {cat.type === 'INCOME' ? 'Przychód' : 'Wydatek'}
                                            </p>
                                        </div>
                                        <button 
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-400/10 transition-colors"
                                            title="Usuń kategorię"
                                        >
                                            <FaTrash size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6 opacity-70">
                        <h2 className="text-xl font-bold text-zinc-100 mb-6">Kategorie systemowe</h2>
                        <div className="flex flex-wrap gap-2">
                            {defaultCategories.map(cat => (
                                <span key={cat.id} className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-400">
                                    {cat.name} ({cat.type === 'INCOME' ? '+' : '-'})
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}