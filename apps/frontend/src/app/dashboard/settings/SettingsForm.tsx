'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import Link from 'next/link';
import { FaArrowLeft, FaUserCog } from 'react-icons/fa';

interface UserProfile {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    nickname: string;
    preferred_currency: number;
}

interface Props {
    initialData: UserProfile;
}

export default function SettingsForm({ initialData }: Props) {
    const router = useRouter();
    const { data: session } = useSession();
    
    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    
    const [formData, setFormData] = useState({
        first_name: initialData.first_name || '',
        nickname: initialData.nickname || '',
        preferred_currency: initialData.preferred_currency || 1 // Zakładamy 1 = PLN jako domyślne
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccessMsg(null);

        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            // PATCH pozwala wysłać tylko te pola, które chcemy zaktualizować
            const payload = {
                first_name: formData.first_name,
                nickname: formData.nickname,
                preferred_currency: parseInt(formData.preferred_currency.toString())
            };

            await api.patch(`${backendUrl}/api/auth/me/`, payload, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });

            setSuccessMsg('Profil został pomyślnie zaktualizowany.');
            router.refresh();
        } catch (err) {
            console.error(err);
            setError('Wystąpił błąd podczas aktualizacji profilu.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900 rounded-3xl p-6 md:p-8 border border-zinc-800 shadow-xl">
                <div>
                    <Link href="/dashboard" className="text-zinc-400 hover:text-[#B266FF] flex items-center gap-2 mb-2 text-sm transition-colors">
                        <FaArrowLeft /> Wróć do panelu
                    </Link>
                    <h1 className="text-3xl font-bold text-zinc-100">Ustawienia Konta</h1>
                    <p className="text-zinc-400 mt-1">Dostosuj swoje dane i preferencje regionalne.</p>
                </div>
            </header>

            <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
                    <FaUserCog className="text-[#B266FF]" /> Dane podstawowe
                </h2>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm">
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div className="bg-green-500/10 border border-green-500/50 text-green-400 p-4 rounded-xl mb-6 text-sm">
                        {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400">Adres Email (tylko do odczytu)</label>
                            <input 
                                type="email" 
                                value={initialData.email} 
                                disabled 
                                className="w-full bg-zinc-950/50 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-500 cursor-not-allowed"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400">Imię</label>
                            <input 
                                type="text" 
                                name="first_name" 
                                value={formData.first_name} 
                                onChange={handleChange}
                                placeholder="Twoje imię"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400">Pseudonim (wyświetlany w apce)</label>
                            <input 
                                type="text" 
                                name="nickname" 
                                value={formData.nickname} 
                                onChange={handleChange}
                                placeholder="Wpisz nick"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400">Preferowana waluta</label>
                            <select 
                                name="preferred_currency" 
                                value={formData.preferred_currency} 
                                onChange={handleChange}
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-[#B266FF] transition-colors"
                            >
                                <option value={1}>PLN - Polski Złoty</option>
                                <option value={2}>USD - Dolar Amerykański</option>
                                <option value={3}>EUR - Euro</option>
                            </select>
                            <p className="text-xs text-zinc-500 mt-1">
                                Wpłynie to na symbol widoczny na Dashboardzie i w statystykach.
                            </p>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-zinc-800 flex justify-end">
                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-bold px-8 py-3 rounded-xl shadow-lg shadow-[#B266FF]/20 transition-all disabled:opacity-50"
                        >
                            {isLoading ? 'Zapisywanie...' : 'Zapisz zmiany'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}