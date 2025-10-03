import React, { useState, useEffect } from 'react';
import { Star, TrendingUp, MessageSquare, Filter, MoreVertical, Send, Reply } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/lib/api';
import { toast } from 'react-hot-toast';

interface Review {
    id: string;
    rating: number;
    comment?: string;
    businessResponse?: string;
    businessResponseAt?: string;
    createdAt: string;
    user: {
        id: string;
        name: string;
    };
    appointment: {
        id: string;
        service: {
            name: string;
        };
    };
}

interface ReviewStats {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
    hasEnoughReviews: boolean;
}

const Reviews = () => {
    const { business } = useAuth();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<ReviewStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [respondingTo, setRespondingTo] = useState<string | null>(null);
    const [responseText, setResponseText] = useState('');
    const [filters, setFilters] = useState({
        page: 1,
        limit: 10,
        minRating: undefined as number | undefined,
        search: ''
    });

    useEffect(() => {
        if (business?.id) {
            fetchReviews();
            fetchStats();
        }
    }, [business, filters]);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const response = await apiClient.getBusinessReviews(
                business?.id || '',
                filters.page,
                filters.limit
            );
            setReviews(response.data || []);
        } catch (error) {
            console.error('Error fetching reviews:', error);
            toast.error('Erro ao carregar avaliações');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await apiClient.getBusinessReviewStats(business?.id || '');
            setStats(response);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleRespond = async (reviewId: string) => {
        if (!responseText.trim()) {
            toast.error('Digite uma resposta');
            return;
        }

        try {
            await apiClient.respondToReview(reviewId, responseText);

            toast.success('Resposta enviada com sucesso!');
            setRespondingTo(null);
            setResponseText('');
            fetchReviews(); // Refresh reviews
        } catch (error) {
            console.error('Error responding to review:', error);
            toast.error('Erro ao enviar resposta');
        }
    };

    const renderStars = (rating: number, size: 'sm' | 'md' = 'sm') => {
        const starSize = size === 'sm' ? 'w-3 h-3 sm:w-4 sm:h-4' : 'w-4 h-4 sm:w-5 sm:h-5';

        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`${starSize} ${i < rating
                    ? 'text-yellow-400 fill-current'
                    : 'text-muted-foreground'
                    }`}
            />
        ));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const statsData = [
        {
            label: "Avaliação Média",
            value: stats?.averageRating ? stats.averageRating.toFixed(1) : "0.0",
            icon: Star,
            color: "text-yellow-500",
            bgColor: "bg-yellow-500/10"
        },
        {
            label: "Total de Avaliações",
            value: stats?.totalReviews?.toString() || "0",
            icon: MessageSquare,
            color: "text-blue-500",
            bgColor: "bg-blue-500/10"
        },
        {
            label: "Taxa de Resposta",
            value: reviews.length > 0
                ? `${Math.round((reviews.filter(r => r.businessResponse).length / reviews.length) * 100)}%`
                : "0%",
            icon: TrendingUp,
            color: "text-green-500",
            bgColor: "bg-green-500/10"
        }
    ];

    if (loading && reviews.length === 0) {
        return (
            <div className="space-y-4 sm:space-y-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="card-mobile animate-pulse">
                            <div className="h-20 bg-muted rounded"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2">
                    <Star className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
                    Avaliações & Comentários
                </h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                    Gerencie avaliações e feedback dos clientes
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                {statsData.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="card-mobile">
                            <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                                        {stat.label}
                                    </p>
                                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-card-foreground truncate">
                                        {stat.value}
                                    </p>
                                </div>
                                <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                                    <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Reviews List */}
            <div className="card-mobile overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-border">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <h2 className="text-lg sm:text-xl font-semibold text-card-foreground">
                            Avaliações Recentes
                        </h2>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Buscar avaliações..."
                                value={filters.search}
                                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                className="px-3 py-2 border border-border rounded-lg text-sm flex-1 sm:w-auto"
                            />
                            <button className="btn-mobile flex items-center justify-center space-x-2 px-4 py-2 border border-border rounded-lg hover:bg-muted bg-background text-foreground">
                                <Filter className="w-4 h-4 text-slate-500" />
                                <span className="text-sm hidden sm:inline">Filtrar</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="divide-y divide-border">
                    {reviews.map((review) => (
                        <div key={review.id} className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-card-foreground text-sm sm:text-base">
                                        {review.user?.name}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-muted-foreground">
                                        Serviço: {review.appointment?.service?.name}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end sm:flex-col sm:items-end gap-2">
                                    <div className="flex items-center space-x-1">
                                        {renderStars(review.rating)}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDate(review.createdAt)}
                                    </span>
                                </div>
                            </div>

                            {review.comment && (
                                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-4">
                                    {review.comment}
                                </p>
                            )}

                            {/* Business Response */}
                            {review.businessResponse ? (
                                <div className="bg-muted/50 rounded-lg p-3 sm:p-4 border-l-4 border-primary">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Reply className="w-4 h-4 text-primary" />
                                        <span className="text-sm font-medium text-primary">Sua Resposta</span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(review.businessResponseAt!)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-foreground">{review.businessResponse}</p>
                                </div>
                            ) : (
                                <div className="mt-4">
                                    {respondingTo === review.id ? (
                                        <div className="space-y-3">
                                            <textarea
                                                value={responseText}
                                                onChange={(e) => setResponseText(e.target.value)}
                                                placeholder="Digite sua resposta..."
                                                className="w-full p-3 border border-border rounded-lg text-sm resize-none"
                                                rows={3}
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleRespond(review.id)}
                                                    className="btn-mobile bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                                                >
                                                    <Send className="w-4 h-4" />
                                                    Enviar Resposta
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setRespondingTo(null);
                                                        setResponseText('');
                                                    }}
                                                    className="btn-mobile border border-border px-4 py-2 rounded-lg text-sm"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setRespondingTo(review.id)}
                                            className="btn-mobile border border-border px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-muted"
                                        >
                                            <Reply className="w-4 h-4 text-blue-500" />
                                            Responder
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {reviews.length === 0 && !loading && (
                    <div className="text-center py-8 sm:py-12">
                        <MessageSquare className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                            Nenhuma avaliação ainda
                        </h3>
                        <p className="text-muted-foreground text-sm sm:text-base">
                            As avaliações dos clientes aparecerão aqui
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reviews;
