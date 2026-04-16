import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ElementType;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  variant?: 'default' | 'glow' | 'alert' | 'success' | 'warning';
  onClick?: () => void;
}

export function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
  variant = 'default',
  onClick,
}: DashboardCardProps) {
  const variantStyles = {
    default: 'bg-white border-af-gray-light',
    glow: 'bg-white border-af-blue/30 shadow-md shadow-af-blue/5',
    alert: 'bg-af-orange/5 border-af-orange/20',
    success: 'bg-af-green/5 border-af-green/20',
    warning: 'bg-af-yellow/5 border-af-yellow/20',
  };

  return (
    <Card
      className={cn(
        'transition-all duration-200',
        variantStyles[variant],
        onClick && 'cursor-pointer hover:scale-[1.02]',
        className
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-af-midnight/70">
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn(
            'p-2 rounded-md',
            variant === 'glow' && 'bg-af-blue/10',
            variant === 'alert' && 'bg-af-orange/10',
            variant === 'success' && 'bg-af-green/10',
            variant === 'warning' && 'bg-af-yellow/10',
            variant === 'default' && 'bg-af-gray-light/50'
          )}>
            <Icon className={cn(
              'w-4 h-4',
              variant === 'glow' && 'text-af-blue',
              variant === 'alert' && 'text-af-orange',
              variant === 'success' && 'text-af-green',
              variant === 'warning' && 'text-af-yellow',
              variant === 'default' && 'text-af-midnight/60'
            )} />
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className={cn(
            'text-3xl font-bold',
            variant === 'glow' && 'text-af-blue iaf-text-glow',
            variant === 'alert' && 'text-af-orange',
            variant === 'success' && 'text-af-green',
            variant === 'warning' && 'text-af-yellow',
            variant === 'default' && 'text-af-navy'
          )}>
            {value}
          </span>
          {trend && (
            <span className={cn(
              'text-xs font-medium',
              trend.isPositive ? 'text-iaf-success' : 'text-iaf-alert'
            )}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-af-midnight/50 mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}
