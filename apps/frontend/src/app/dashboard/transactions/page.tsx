import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FaArrowUp, FaArrowDown, FaPlus, FaArrowLeft, FaEdit } from "react-icons/fa";
import DeleteTransactionButton from "./DeleteTransactionButton";

interface Transaction {
    id: number;
    amount: string;
    type: 'EXPENSE' | 'INCOME';
    date: string;
    description: string;
    is_realized: boolean;
}

interface Wallet {
    currency_symbol: string;
}

export default async function TransactionsPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const API_URL = process.env.INTERNAL_API_URL || "http://backend:8080";

    const fetchOptions = {
        headers: {
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json'
        },
        cache: 'no-store' as RequestCache
    };

    const [transactionsRes, walletRes] = await Promise.all([
        fetch(`${API_URL}/api/finances/transactions/`, fetchOptions),
        fetch(`${API_URL}/api/finances/wallet/`, fetchOptions)
    ]);

    if (!transactionsRes.ok) {
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex items-center justify-center">
                <p className="text-red-400 border border-red-500/50 bg-red-500/10 p-4 rounded-xl">
                    Nie udało się pobrać historii transakcji z serwera.
                </p>
            </div>
        );
    }

    const transactions: Transaction[] = await transactionsRes.json();
    const wallet: Wallet | null = walletRes.ok ? await walletRes.json() : null;
    const currency = wallet?.currency_symbol || 'PLN';

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900 rounded-3xl p-6 md:p-8 border border-zinc-800 shadow-xl">
                    <div>
                        <Link href="/dashboard" className="text-zinc-400 hover:text-[#B266FF] flex items-center gap-2 mb-2 text-sm transition-colors">
                            <FaArrowLeft /> Wróć do panelu
                        </Link>
                        <h1 className="text-3xl font-bold text-zinc-100">Historia operacji</h1>
                        <p className="text-zinc-400 mt-1">Pełne zestawienie Twoich przychodów i wydatków.</p>
                    </div>
                    <Link 
                        href="/dashboard/transactions/new"
                        className="bg-[#B266FF] hover:bg-[#9b4de0] text-zinc-950 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-[#B266FF]/20 transition-all"
                    >
                        <FaPlus /> Dodaj operację
                    </Link>
                </header>

                <section className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl overflow-hidden p-6 md:p-8">
                    {transactions.length === 0 ? (
                        <div className="text-center text-zinc-500 py-12">
                            Brak zarejestrowanych transakcji w systemie.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-zinc-950/50 text-zinc-500 text-sm border-b border-zinc-800">
                                        <th className="p-4 font-medium">Data</th>
                                        <th className="p-4 font-medium">Opis</th>
                                        <th className="p-4 font-medium text-right">Kwota</th>
                                        <th className="p-4 font-medium text-center">Akcje</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/50">
                                    {transactions.map((tx) => (
                                        <tr key={tx.id} className="hover:bg-zinc-800/30 transition-colors">
                                            <td className="p-4 text-zinc-400 text-sm whitespace-nowrap">
                                                {new Date(tx.date).toLocaleDateString('pl-PL')}
                                            </td>
                                            <td className="p-4 text-zinc-200 font-medium">
                                                {tx.description}
                                                {!tx.is_realized && (
                                                    <span className="ml-2 text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md">
                                                        Oczekująca
                                                    </span>
                                                )}
                                            </td>
                                            <td className={`p-4 text-right font-bold whitespace-nowrap ${tx.type === 'INCOME' ? 'text-green-400' : 'text-zinc-100'}`}>
                                                <div className="flex items-center justify-end gap-2">
                                                    {tx.type === 'INCOME' ? <FaArrowUp size={12} className="text-green-400/70" /> : <FaArrowDown size={12} className="text-red-400/70" />}
                                                    {tx.type === 'INCOME' ? '+' : '-'}{tx.amount} {currency}
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link 
                                                        href={`/dashboard/transactions/${tx.id}/edit`} 
                                                        className="text-[#B266FF] hover:text-[#9b4de0] p-2 rounded-lg hover:bg-[#B266FF]/10 transition-colors" 
                                                        title="Edytuj"
                                                    >
                                                        <FaEdit size={14} />
                                                    </Link>
                                                    <DeleteTransactionButton id={tx.id} />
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