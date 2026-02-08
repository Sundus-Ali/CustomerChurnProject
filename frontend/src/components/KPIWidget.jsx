import { TrendingUp, TrendingDown } from 'lucide-react'

const KPIWidget = ({
    title,
    value,
    change,
    changeType = 'positive',
    icon: Icon,
    iconBgColor = 'bg-primary-100',
    iconColor = 'text-primary-600'
}) => {
    const isPositive = changeType === 'positive'

    return (
        <div className="stat-card">
            <div>
                <p className="text-sm text-gray-500 mb-1">{title}</p>
                <p className="kpi-value">{value}</p>
                {change && (
                    <div className={isPositive ? 'kpi-change-positive' : 'kpi-change-negative'}>
                        {isPositive ? (
                            <TrendingUp className="w-3 h-3" />
                        ) : (
                            <TrendingDown className="w-3 h-3" />
                        )}
                        <span>{change}</span>
                    </div>
                )}
            </div>
            {Icon && (
                <div className={`w-12 h-12 ${iconBgColor} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
            )}
        </div>
    )
}

export default KPIWidget
