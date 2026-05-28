'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApiClient } from '@/common/config/axios/axios.instance';
import { FaTrash } from 'react-icons/fa';

export default function DeleteTransactionButton({ id }: { id: number }) {
    const router = useRouter();
    const { data: session } = useSession();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm('Czy na pewno chcesz trwale usunąć tę transakcję?')) return;
        
        setIsDeleting(true);
        try {
            const api = getApiClient();
            const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
            
            await api.delete(`${backendUrl}/api/finances/transactions/${id}/`, {
                headers: { 'Authorization': `Bearer ${session?.accessToken}` }
            });
            
            router.refresh(); // Odświeża tabelę po usunięciu
        } catch (err) {
            console.error(err);
            alert('Wystąpił błąd podczas usuwania transakcji.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-400/10 transition-colors disabled:opacity-50"
            title="Usuń transakcję"
        >
            <FaTrash size={14} />
        </button>
    );
}