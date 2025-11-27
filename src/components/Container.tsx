import { cn } from '@/lib/utils'
import { forwardRef, HTMLAttributes } from 'react'

const Container = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className }, ref) => (
    <div className={cn('max-w-4xl mx-auto py-6', className)} ref={ref}></div>
  ),
)
Container.displayName = 'Container'

export default Container
