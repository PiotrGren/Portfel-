import { auth } from "@/auth";
import { redirect } from "next/navigation";
import CategoryManager from "./CategoryManager";

export default async function CategoriesPage() {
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

    const res = await fetch(`${API_URL}/api/finances/categories/`, fetchOptions);

    if (!res.ok) {
        redirect("/dashboard?error=categories_fetch_failed");
    }

    const categories = await res.json();

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <CategoryManager initialCategories={categories} />
            </div>
        </div>
    );
}