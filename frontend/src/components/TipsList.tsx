import { AlertTriangle, AlertCircle, Info, Lightbulb, Wrench } from 'lucide-react'
import type { Issue } from '../api/types'

const priorityConfig = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-700',
    iconColor: 'text-red-500',
  },
  high: {
    icon: AlertCircle,
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    badge: 'bg-orange-100 text-orange-700',
    iconColor: 'text-orange-500',
  },
  medium: {
    icon: Info,
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    badge: 'bg-yellow-100 text-yellow-700',
    iconColor: 'text-yellow-500',
  },
  low: {
    icon: Lightbulb,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-700',
    iconColor: 'text-blue-500',
  },
}

interface Props {
  issues: Issue[]
  onFix?: (issue: Issue) => void
}

export default function TipsList({ issues, onFix }: Props) {
  if (issues.length === 0) {
    return (
      <p className="text-gray-500 text-sm">No issues found — great resume!</p>
    )
  }

  // Sort: critical first, low last
  const order = ['critical', 'high', 'medium', 'low'] as const
  const sorted = [...issues].sort(
    (a, b) => order.indexOf(a.priority) - order.indexOf(b.priority),
  )

  return (
    <div className="space-y-3">
      {sorted.map((issue, i) => {
        const config = priorityConfig[issue.priority] || priorityConfig.medium
        const Icon = config.icon
        return (
          <div
            key={i}
            className={`${config.bg} ${config.border} border rounded-lg p-4`}
          >
            <div className="flex items-start gap-3">
              <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${config.iconColor}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 text-sm">
                    {issue.title}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.badge}`}
                  >
                    {issue.priority}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{issue.description}</p>
                {issue.action && (
                  <div className="flex items-center justify-between mt-2 gap-3">
                    <p className="text-sm text-gray-700 font-medium">
                      Fix: {issue.action}
                    </p>
                    {onFix && (
                      <button
                        onClick={() => onFix(issue)}
                        className="flex-shrink-0 flex items-center gap-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium text-xs py-1.5 px-3 rounded-lg transition-colors shadow-sm"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Fix Now
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
