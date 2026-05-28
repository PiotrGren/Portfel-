import { auth } from "@/auth";
import { redirect } from "next/navigation";
import TransactionForm from "./TransactionForm";

export default async function NewTransactionPage() {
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

    const [categoriesRes, walletRes] = await Promise.all([
        fetch(`${API_URL}/api/finances/categories/`, fetchOptions),
        fetch(`${API_URL}/api/finances/wallet/`, fetchOptions)
    ]);

    if (!categoriesRes.ok) {
        redirect("/dashboard?error=categories_fetch_failed");
    }

    const categories = await categoriesRes.json();
    const wallet = walletRes.ok ? await walletRes.json() : null;

    let walletId = null;
    if (wallet) {
        walletId = Array.isArray(wallet) ? wallet[0]?.id : wallet.id;
    }

    if (!walletId) {
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8 flex items-center justify-center">
                <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center">
                    <h2 className="text-xl font-bold mb-4">Brak aktywnego portfela</h2>
                    <p className="text-zinc-400">Twój profil nie posiada jeszcze przypisanego portfela w bazie danych.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <TransactionForm categories={categories} walletId={walletId} />
            </div>
        </div>
    );
}