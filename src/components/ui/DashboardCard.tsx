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
    default: 'bg-af-navy border-af-navy/20',
    glow: 'bg-af-navy border-af-blue/30 shadow-md shadow-af-blue/10',
    alert: 'bg-af-navy border-af-orange/30',
    success: 'bg-af-navy border-af-green/30',
    warning: 'bg-af-navy border-af-yellow/30',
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
        <CardTitle className="text-sm font-medium text-slate-400">
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn(
            'p-2 rounded-md',
            variant === 'glow' && 'bg-af-blue/15',
            variant === 'alert' && 'bg-af-orange/15',
            variant === 'success' && 'bg-af-green/15',
            variant === 'warning' && 'bg-af-yellow/15',
            variant === 'default' && 'bg-af-midnight/50'
          )}>
            <Icon className={cn(
              'w-4 h-4',
              variant === 'glow' && 'text-af-blue',
              variant === 'alert' && 'text-af-orange',
              variant === 'success' && 'text-af-green',
              variant === 'warning' && 'text-af-yellow',
              variant === 'default' && 'text-slate-300'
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
            variant === 'default' && 'text-white'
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
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}
