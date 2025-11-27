import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { LoadingSwap } from '@/components/ui/loading-swap'
import { db } from '@/db'
import { todos } from '@/db/schema'
import {
  createFileRoute,
  Link,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { ArrowLeft, PlusIcon } from 'lucide-react'
import { FormEvent, useRef, useTransition } from 'react'
import z from 'zod'

export const createTodo = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      name: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await db.insert(todos).values({
      ...data,
      isCompleted: false,
    })

    throw redirect({
      to: '/',
    })
  })

export const Route = createFileRoute('/todos/new/')({
  component: RouteComponent,
})

function RouteComponent() {
  const router = useRouter()

  const nameRef = useRef<HTMLInputElement | null>(null)

  const [isLoading, startTransition] = useTransition()

  const addTodo = useServerFn(createTodo)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const name = nameRef.current?.value
    if (!name) return

    startTransition(async () => {
      await addTodo({
        data: {
          name,
        },
      })

      router.invalidate()
    })
  }

  return (
    <div className="max-w-4xl mx-auto py-6 flex gap-4 flex-col px-4">
      <div className="flex items-center gap-4">
        <Link to="/">
          <ArrowLeft className="cursor-pointer" />
        </Link>
        <div className="font-semibold text-2xl">Todo List</div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Todo</CardTitle>
          <CardDescription>
            Create a new task to add todo your list
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-2 items-center">
            <Input
              autoFocus
              ref={nameRef}
              placeholder="Enter your todo..."
              className="flex-1"
              aria-label="Name"
            />
            <Button type="submit" disabled={isLoading}>
              <LoadingSwap
                isLoading={isLoading}
                className="flex gap-2 items-center"
              >
                <PlusIcon /> Add
              </LoadingSwap>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
