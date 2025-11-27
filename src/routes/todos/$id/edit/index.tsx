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
  notFound,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { ArrowLeft, PlusIcon } from 'lucide-react'
import { FormEvent, useRef, useTransition } from 'react'
import z from 'zod'

export const updateTodo = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await db.update(todos).set(data).where(eq(todos.id, data.id))

    throw redirect({
      to: '/',
    })
  })

const loaderFn = createServerFn({ method: 'GET' })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const todo = await db.query.todos.findFirst({
      where: eq(todos.id, data.id),
    })

    if (todo == null) throw notFound()

    return todo
  })

export const Route = createFileRoute('/todos/$id/edit/')({
  component: RouteComponent,
  loader: ({ params }) => loaderFn({ data: params }),
})

function RouteComponent() {
  const router = useRouter()

  const todo = Route.useLoaderData()

  const nameRef = useRef<HTMLInputElement | null>(null)

  const [isLoading, startTransition] = useTransition()

  const updateTodoFn = useServerFn(updateTodo)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const name = nameRef.current?.value
    if (!name) return

    startTransition(async () => {
      await updateTodoFn({
        data: {
          id: todo.id,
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
          <CardTitle>Edit Todo</CardTitle>
          <CardDescription>
            Update the details of your todo item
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
              defaultValue={todo.name}
            />
            <Button type="submit" disabled={isLoading}>
              <LoadingSwap
                isLoading={isLoading}
                className="flex gap-2 items-center"
              >
                <PlusIcon /> Update
              </LoadingSwap>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
