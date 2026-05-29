import { auth } from "@/auth";
import { redirect } from "next/navigation";
import TransactionForm from "./TransactionForm";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface Category { id: number; name: string; type: 'EXPENSE' | 'INCOME'; user: number | null; }
interface Wallet { id: number; }

export default async function NewTransactionPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const api = getApiClient({ accessToken: session.accessToken });
    let categories: Category[] = [];
    let wallet: Wallet | Wallet[] | null = null;

    try {
        //const config = { headers: { 'Authorization': `Bearer ${session.accessToken}` } };

        const [categoriesRes, walletRes] = await Promise.all([
            api.get('/api/finances/categories/'),
            api.get('/api/finances/wallet/')
        ]);

        categories = categoriesRes.data as Category[];
        wallet = walletRes.data as Wallet | Wallet[];
    } catch (err) {
        console.error(err);
        redirect("/dashboard?error=categories_fetch_failed");
    }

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