import { Loader2 } from 'lucide-react'

interface Props {
  message?: string
}

export default function LoadingSpinner({ message = 'Analyzing...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="w-10 h-10 text-primary-600 animate-spin mb-4" />
      <p className="text-gray-600 font-medium">{message}</p>
      <p className="text-sm text-gray-400 mt-1">
        AI is processing your resume
      </p>
    </div>
  )
}
