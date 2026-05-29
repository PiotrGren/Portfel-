import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RecurringManager from "./RecurringManager";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface Category { id: number; name: string; type: 'EXPENSE' | 'INCOME'; }
interface RecurringPlan { id: number; amount: string; type: 'EXPENSE' | 'INCOME'; frequency: string; start_date: string; end_date: string | null; description: string; category: number; }
interface Wallet { currency_symbol: string; }

export default async function RecurringPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const api = getApiClient({ accessToken: session.accessToken });
    let plans: RecurringPlan[] = [];
    let categories: Category[] = [];
    let wallet: Wallet | null = null;

    try {
        // const config = { headers: { 'Authorization': `Bearer ${session.accessToken}` } };

        const [recurringRes, categoriesRes, walletRes] = await Promise.all([
            api.get('/api/finances/recurring/'),
            api.get('/api/finances/categories/'),
            api.get('/api/finances/wallet/')
        ]);

        plans = recurringRes.data as RecurringPlan[];
        categories = categoriesRes.data as Category[];
        wallet = walletRes.data as Wallet;
    } catch (err) {
        console.error(err);
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex items-center justify-center">
                <p className="text-red-400 border border-red-500/50 bg-red-500/10 p-4 rounded-xl">
                    Nie udało się pobrać danych o subskrypcjach.
                </p>
            </div>
        );
    }

    const currency = wallet?.currency_symbol || 'PLN';

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-6xl mx-auto">
                <RecurringManager initialPlans={plans} categories={categories} currency={currency} />
            </div>
        </div>
    );
}