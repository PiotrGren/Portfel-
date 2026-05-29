import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface BreakdownItem {
    category__name: string;
    type: 'EXPENSE' | 'INCOME';
    total: string;
}

interface ReportData {
    year: number;
    month: number;
    total_realized_income: string;
    total_realized_expense: string;
    net_savings: string;
    breakdown: BreakdownItem[];
}

interface PageProps {
    searchParams: Promise<{ month?: string; year?: string }>;
}

interface Wallet { currency_symbol: string; }

export default async function StatisticsPage({ searchParams }: PageProps) {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const resolvedParams = await searchParams;
    const currentDate = new Date();
    const month = resolvedParams.month || (currentDate.getMonth() + 1).toString();
    const year = resolvedParams.year || currentDate.getFullYear().toString();

    const api = getApiClient({ accessToken: session.accessToken });
    let report: ReportData;
    let wallet: Wallet | null = null;

    try {
        // const config = { headers: { 'Authorization': `Bearer ${session.accessToken}` } };

        const [reportRes, walletRes] = await Promise.all([
            api.get(`/api/finances/report/?month=${month}&year=${year}`),
            api.get('/api/finances/wallet/')
        ]);

        report = reportRes.data as ReportData;
        wallet = walletRes.data as Wallet;
    } catch (err) {
        console.error(err);
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex items-center justify-center">
                <p className="text-red-400 border border-red-500/50 bg-red-500/10 p-4 rounded-xl">
                    Nie udalo sie pobrac danych do raportu.
                </p>
            </div>
        );
    }
    const currency = wallet?.currency_symbol || 'PLN';

    const expensesBreakdown = report.breakdown.filter(item => item.type === 'EXPENSE');
    const incomesBreakdown = report.breakdown.filter(item => item.type === 'INCOME');
    
    const maxExpense = expensesBreakdown.length > 0 
        ? Math.max(...expensesBreakdown.map(item => parseFloat(item.total))) 
        : 1;

    const monthNames = [
        "Styczen", "Luty", "Marzec", "Kwiecien", "Maj", "Czerwiec",
        "Lipiec", "Sierpien", "Wrzesien", "Pazdziernik", "Listopad", "Grudzien"
    ];

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900 rounded-3xl p-6 md:p-8 border border-zinc-800 shadow-xl">
                    <div>
                        <Link href="/dashboard" className="text-zinc-400 hover:text-[#B266FF] flex items-center gap-2 mb-2 text-sm transition-colors">
                            <FaArrowLeft /> Wroc do panelu
                        </Link>
                        <h1 className="text-3xl font-bold text-zinc-100">Statystyki</h1>
                        <p className="text-zinc-400 mt-1">Podsumowanie dla: {monthNames[report.month - 1]} {report.year}</p>
                    </div>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg">
                        <p className="text-sm font-medium text-zinc-400 mb-1">Przychody</p>
                        <h2 className="text-2xl font-bold text-green-400">
                            +{report.total_realized_income} {currency}
                        </h2>
                    </div>

                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg">
                        <p className="text-sm font-medium text-zinc-400 mb-1">Wydatki</p>
                        <h2 className="text-2xl font-bold text-red-400">
                            -{report.total_realized_expense} {currency}
                        </h2>
                    </div>

                    <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-lg">
                        <p className="text-sm font-medium text-zinc-400 mb-1">Bilans miesiaca (Oszczednosci)</p>
                        <h2 className={`text-2xl font-bold ${parseFloat(report.net_savings) >= 0 ? 'text-zinc-100' : 'text-red-400'}`}>
                            {parseFloat(report.net_savings) > 0 ? '+' : ''}{report.net_savings} {currency}
                        </h2>
                    </div>
                </section>

                <section className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6 md:p-8">
                    <h2 className="text-xl font-bold text-zinc-100 mb-6">Struktura wydatkow</h2>
                    
                    {expensesBreakdown.length === 0 ? (
                        <p className="text-zinc-500 text-center py-8">Brak zarejestrowanych wydatkow w tym miesiacu.</p>
                    ) : (
                        <div className="space-y-6">
                            {expensesBreakdown.map((item, index) => {
                                const percentage = (parseFloat(item.total) / maxExpense) * 100;
                                return (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium text-zinc-200">{item.category__name}</span>
                                            <span className="text-zinc-400">{item.total} {currency}</span>
                                        </div>
                                        <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-[#B266FF] rounded-full transition-all duration-1000 ease-out"
                                                style={{ width: `${Math.max(percentage, 2)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {incomesBreakdown.length > 0 && (
                    <section className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-xl p-6 md:p-8">
                        <h2 className="text-xl font-bold text-zinc-100 mb-6">Zrodla przychodow</h2>
                        <div className="space-y-4">
                            {incomesBreakdown.map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                                    <span className="font-medium text-zinc-200">{item.category__name}</span>
                                    <span className="text-green-400 font-bold">+{item.total} {currency}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}