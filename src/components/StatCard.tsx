import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    icon: LucideIcon;
    iconColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    change,
    changeType = 'neutral',
    icon: Icon,
    iconColor = 'text-blue-500'
}) => {
    const getChangeColor = () => {
        switch (changeType) {
            case 'positive': return 'text-green-600 dark:text-green-400';
            case 'negative': return 'text-red-600 dark:text-red-400';
            default: return 'text-muted-foreground';
        }
    };

    return (
        <div className="card-mobile hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 truncate">
                        {title}
                    </p>
                    <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-card-foreground mb-1 sm:mb-2">
                        {value}
                    </p>
                    {change && (
                        <p className={`text-xs sm:text-sm ${getChangeColor()} line-clamp-2`}>
                            {change}
                        </p>
                    )}
                </div>
                <div className={`p-2 sm:p-3 rounded-lg bg-muted ${iconColor} flex-shrink-0 ml-2`}>
                    <Icon size={16} className="sm:hidden" />
                    <Icon size={20} className="hidden sm:block lg:hidden" />
                    <Icon size={24} className="hidden lg:block" />
                </div>
            </div>
        </div>
    );
};

export default StatCard;