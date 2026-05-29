import { auth } from "@/auth";
import { redirect } from "next/navigation";
import SettingsForm from "./SettingsForm";
import { getApiClient } from "@/common/config/axios/axios.instance";

interface UserProfile { id: number; email: string; first_name: string; last_name: string; nickname: string; preferred_currency: number; }

export default async function SettingsPage() {
    const session = await auth();

    if (!session || !session.accessToken) {
        redirect("/auth/login");
    }

    const api = getApiClient();
    let profileData: UserProfile;

    try {
        const res = await api.get('/api/auth/me/', {
            headers: { 'Authorization': `Bearer ${session.accessToken}` }
        });
        profileData = res.data as UserProfile;
    } catch (err) {
        console.error(err);
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex items-center justify-center">
                <p className="text-red-400 border border-red-500/50 bg-red-500/10 p-4 rounded-xl">
                    Nie udało się pobrać danych profilu.
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <SettingsForm initialData={profileData} />
            </div>
        </div>
    );
}