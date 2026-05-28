import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RecurringManager from "./RecurringManager";

export default async function RecurringPage() {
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

    const [recurringRes, categoriesRes, walletRes] = await Promise.all([
        fetch(`${API_URL}/api/finances/recurring/`, fetchOptions),
        fetch(`${API_URL}/api/finances/categories/`, fetchOptions),
        fetch(`${API_URL}/api/finances/wallet/`, fetchOptions)
    ]);

    if (!recurringRes.ok || !categoriesRes.ok) {
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex items-center justify-center">
                <p className="text-red-400 border border-red-500/50 bg-red-500/10 p-4 rounded-xl">
                    Nie udało się pobrać danych o subskrypcjach.
                </p>
            </div>
        );
    }

    const plans = await recurringRes.json();
    const categories = await categoriesRes.json();
    const wallet = walletRes.ok ? await walletRes.json() : null;
    const currency = wallet?.currency_symbol || 'PLN';

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-6xl mx-auto">
                <RecurringManager initialPlans={plans} categories={categories} currency={currency} />
            </div>
        </div>
    );
}