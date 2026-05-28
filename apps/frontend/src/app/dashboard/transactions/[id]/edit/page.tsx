import { auth } from "@/auth";
import { redirect } from "next/navigation";
import EditTransactionForm from "./EditTransactionForm";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function EditTransactionPage({ params }: PageProps) {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const API_URL = process.env.INTERNAL_API_URL || "http://backend:8080";

    const fetchOptions = {
        headers: {
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json'
        },
        cache: 'no-store' as RequestCache
    };

    const [transactionsRes, categoriesRes] = await Promise.all([
        fetch(`${API_URL}/api/finances/transactions/`, fetchOptions),
        fetch(`${API_URL}/api/finances/categories/`, fetchOptions)
    ]);

    if (!transactionsRes.ok || !categoriesRes.ok) {
        redirect("/dashboard/transactions?error=fetch_failed");
    }

    const transactions = await transactionsRes.json();
    const categories = await categoriesRes.json();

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