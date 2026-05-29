import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RecurringManager from "./RecurringManager";
import { getApiClient } from "@/common/config/axios/axios.instance";

export default async function RecurringPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const api = getApiClient();
    let plans = [];
    let categories = [];
    let wallet: any = null;

    try {
        const config = {
            headers: { 'Authorization': `Bearer ${session.accessToken}` }
        };

        const [recurringRes, categoriesRes, walletRes] = await Promise.all([
            api.get('/api/finances/recurring/', config),
            api.get('/api/finances/categories/', config),
            api.get('/api/finances/wallet/', config)
        ]);

        plans = recurringRes.data as any[];
        categories = categoriesRes.data as any[];
        wallet = walletRes.data as any;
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