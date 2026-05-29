import { auth } from "@/auth";
import { cookies } from "next/headers";
import { SignOutButton } from "@/common/components/auth/authButtons/signOutButton";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FaWallet, FaArrowUp, FaArrowDown, FaPlus, FaList, FaChartBar, FaSync, FaCog } from "react-icons/fa";
import WalletInitForm from "./WalletInitForm";
import { getApiClient } from "@/common/config/axios/axios.instance";
// Interfejsy danych na podstawie kontraktu API
interface Wallet {
    current_balance: string;
    free_funds: string;
    currency_symbol: string;
}

interface Transaction {
    id: number;
    amount: string;
    type: 'EXPENSE' | 'INCOME';
    date: string;
    description: string;
    category_name?: string;
}

interface UserProfile {
    first_name?: string;
    nickname?: string;
    email?: string;
}

export default async function DashboardPage() {
    // 1. Autoryzacja na poziomie serwera
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    // Omijamy cache Next.js i wymuszamy strzał bezpośrednio do kontenera Django
    //const API_URL = process.env.INTERNAL_API_URL || "http://backend:8080";

    // Konfiguracja nagłówków do Fetch API
    //const fetchOptions = {
    //    headers: {
    //        'Authorization': `Bearer ${session.accessToken}`,
    //        'Content-Type': 'application/json'
    //    },
    //    cache: 'no-store' as RequestCache // Wymuszamy zawsze świeże dane
    //};

    // 2. Równoległe pobieranie danych z Django (Profil, Portfel, Transakcje)
    //const [profileRes, walletRes, transactionsRes] = await Promise.all([
    //    fetch('/api/auth/me/', fetchOptions),
    //    fetch('/api/finances/wallet/', fetchOptions),
    //    fetch('/api/finances/transactions/', fetchOptions)
    //]);

    // Weryfikacja sesji
    //if (!profileRes.ok) {
    //    redirect("/auth/login?session_expired=true");
    //}
    // Inicjalizacja klienta Axios
    const api = getApiClient({ accessToken: session.accessToken });

    let userData: UserProfile = {};
    let walletData: Wallet | null = null;
    let transactionsData: Transaction[] = [];

    try {
        // const config = { headers: { 'Authorization': `Bearer ${session.accessToken}` } };

        const [profileRes, walletRes, transactionsRes] = await Promise.all([
            api.get('/api/auth/me/'),
            api.get('/api/finances/wallet/'),
            api.get('/api/finances/transactions/')
        ]);

        userData = profileRes.data as UserProfile;
        walletData = walletRes.data as Wallet;
        transactionsData = transactionsRes.data as Transaction[];
    } catch (err) {
        console.error(err);
        redirect("/auth/login?session_expired=true");
    }
    // Parsowanie odpowiedzi
    //const userData = await profileRes.json();
    //const walletData: Wallet | null = walletRes.ok ? await walletRes.json() : null;
    //const transactionsData: Transaction[] = transactionsRes.ok ? await transactionsRes.json() : [];

    const cookieStore = await cookies();
    const isInitializedCookie = cookieStore.get("wallet_initialized")?.value === "true";

    // Użytkownik jest "nowy", jeśli ma 0 zł na koncie, 0 transakcji i nie widział ekranu powitalnego
    const isBrandNewAccount = walletData && parseFloat(walletData.current_balance) === 0 && transactionsData.length === 0 && !isInitializedCookie;

    if (!walletData || isBrandNewAccount) {
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8 flex flex-col">
                <div className="flex justify-end max-w-6xl w-full mx-auto mb-4">
                    <SignOutButton />
                </div>
                <WalletInitForm />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* --- Nagłówek i powitanie --- */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900 rounded-3xl p-6 md:p-8 border border-zinc-800 shadow-xl">
                    <div>
                        <h1 className="text-3xl font-bold text-zinc-100 mb-1">
                            Cześć, <span className="text-[#B266FF]">{userData.first_name || userData.nickname || 'Użytkowniku'}</span> 👋
                        </h1>
                        <p className="text-zinc-400">Oto bieżące podsumowanie Twoich finansów.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link 
                            href="/dashboard/statistics"
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all border border-zinc-700 hidden md:flex"
                            title="Statystyki"
                        >
                            <FaChartBar />
                        </Link>
                        <Link 
                            href="/dashboard/recurring"
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all border border-zinc-700 hidden lg:flex"
                            title="Subskrypcje i raty"
                        >
                            <FaSync />
                        </Link>
                        <Link 
                            href="/dashboard/categories"
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all border border-zinc-700 hidden md:flex"
                            title="Kategorie"
                        >
                            <FaList />
                        </Link>
                        <Link 
                            href="/dashboard/transactions/new"
                            className="bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-[#B266FF]/20 transition-all"
                        >
                            <FaPlus /> <span className="hidden sm:inline">Dodaj</span>
                        </Link>
                        <Link 
                            href="/dashboard/settings"
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 p-3 rounded-xl flex items-center transition-all border border-zinc-700"
                            title="Ustawienia konta"
                        >
                            <FaCog />
                        </Link>
                        <SignOutButton />
                    </div>
                </header>

                {/* --- Karty podsumowujące statystyki --- */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Dostępne środki */}
                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-zinc-400 mb-1">Dostępne środki</p>
                            <h2 className="text-3xl font-bold text-zinc-100">
                                {walletData ? `${walletData.free_funds} ${walletData.currency_symbol}` : '---'}
                            </h2>
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-[#B266FF]/10 flex items-center justify-center text-[#B266FF]">
                            <FaWallet size={26} />
                        </div>
                    </div>

                    {/* Całkowite Saldo (Konto + Oszczędności) */}
                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-zinc-400 mb-1">Całkowite Saldo</p>
                            <h2 className="text-2xl font-bold text-zinc-300">
                                {walletData ? `${walletData.current_balance} ${walletData.currency_symbol}` : '---'}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                            <FaWallet size={20} />
                        </div>
                    </div>

                    {/* Szybkie info o profilu */}
                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg flex flex-col justify-center">
                        <p className="text-sm font-medium text-zinc-400 mb-2">Aktywne konto</p>
                        <div className="flex items-center gap-2 text-zinc-300">
                            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                            <span className="truncate">{userData.email}</span>
                        </div>
                    </div>
                </section>

                {/* --- Tabela z historią transakcji --- */}
                <section className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl overflow-hidden">
                    <div className="p-6 md:p-8 border-b border-zinc-800 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-zinc-100">Ostatnie operacje</h2>
                        <Link href="/dashboard/transactions" className="text-sm text-[#B266FF] hover:underline">
                            Zobacz wszystkie
                        </Link>
                    </div>

                    {transactionsData.length === 0 ? (
                        <div className="p-12 text-center text-zinc-500 flex flex-col items-center">
                            <FaWallet size={48} className="mb-4 opacity-20" />
                            <p>Brak historii operacji.</p>
                            <p className="text-sm mt-1">Dodaj pierwszą transakcję, aby rozpocząć analizę wydatków.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-zinc-950/50 text-zinc-500 text-sm border-b border-zinc-800">
                                        <th className="p-4 pl-6 md:pl-8 font-medium">Data</th>
                                        <th className="p-4 font-medium">Opis</th>
                                        <th className="p-4 font-medium text-right pr-6 md:pr-8">Kwota</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/50">
                                    {transactionsData.map((tx) => (
                                        <tr key={tx.id} className="hover:bg-zinc-800/30 transition-colors">
                                            <td className="p-4 pl-6 md:pl-8 text-zinc-400 text-sm whitespace-nowrap">
                                                {new Date(tx.date).toLocaleDateString('pl-PL')}
                                            </td>
                                            <td className="p-4 text-zinc-200 font-medium">
                                                {tx.description}
                                            </td>
                                            <td className={`p-4 pr-6 md:pr-8 text-right font-bold whitespace-nowrap ${tx.type === 'INCOME' ? 'text-green-400' : 'text-zinc-100'}`}>
                                                <div className="flex items-center justify-end gap-2">
                                                    {tx.type === 'INCOME' ? <FaArrowUp size={12} className="text-green-400/70" /> : <FaArrowDown size={12} className="text-red-400/70" />}
                                                    {tx.type === 'INCOME' ? '+' : '-'}{tx.amount} {walletData?.currency_symbol || 'PLN'}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}