import { auth } from "@/auth";
import { redirect } from "next/navigation";
import EditTransactionForm from "./EditTransactionForm";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface PageProps {
    params: Promise<{ id: string }>;
}

interface Category { id: number; name: string; type: 'EXPENSE' | 'INCOME'; }
interface TransactionData { id: number; type: 'EXPENSE' | 'INCOME'; amount: string; date: string; category: number; description: string; is_realized: boolean; wallet: number; }

export default async function EditTransactionPage({ params }: PageProps) {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const api = getApiClient({ accessToken: session.accessToken });
    let transactions: TransactionData[] = [];
    let categories: Category[] = [];

    try {
        // const config = { headers: { 'Authorization': `Bearer ${session.accessToken}` } };

        const [transactionsRes, categoriesRes] = await Promise.all([
            api.get('/api/finances/transactions/'),
            api.get('/api/finances/categories/')
        ]);

        transactions = transactionsRes.data as TransactionData[];
        categories = categoriesRes.data as Category[];
    } catch (err) {
        console.error(err);
        redirect("/dashboard/transactions?error=fetch_failed");
    }

    const transaction = transactions.find((t: { id: number }) => t.id === parseInt(id));

    if (!transaction) {
        redirect("/dashboard/transactions?error=not_found");
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <EditTransactionForm initialData={transaction} categories={categories} />
            </div>
        </div>
    );
}