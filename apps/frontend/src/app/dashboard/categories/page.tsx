import { auth } from "@/auth";
import { redirect } from "next/navigation";
import CategoryManager from "./CategoryManager";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface Category { id: number; name: string; type: 'EXPENSE' | 'INCOME'; user: number | null; }

export default async function CategoriesPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const api = getApiClient();
    let categories: Category[] = [];

    try {
        const res = await api.get('/api/finances/categories/', {
            headers: { 'Authorization': `Bearer ${session.accessToken}` }
        });
        categories = res.data as Category[];
    } catch (error) {
        console.error(error);
        redirect("/dashboard?error=categories_fetch_failed");
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <CategoryManager initialCategories={categories} />
            </div>
        </div>
    );
}