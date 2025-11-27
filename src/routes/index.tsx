import { ActionButton } from '@/components/ui/action-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { db } from '@/db'
import { todos } from '@/db/schema'
import { cn } from '@/lib/utils'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { Plus, SquarePen, Trash2Icon } from 'lucide-react'
import { startTransition } from 'react'
import z from 'zod'

export const getListTodos = createServerFn({
  method: 'GET',
}).handler(() => {
  return db.query.todos.findMany()
})

export const checkTodo = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      id: z.string().min(1),
      isComplete: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    await db
      .update(todos)
      .set({
        isCompleted: data.isComplete,
      })
      .where(eq(todos.id, data.id))

    return { error: false }
  })

export const deleteTodo = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      id: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await db.delete(todos).where(eq(todos.id, data.id))

    return { error: false }
  })

export const Route = createFileRoute('/')({
  loader: () => {
    return getListTodos()
  },
  component: App,
})

function App() {
  const router = useRouter()

  const todos = Route.useLoaderData()

  const deleteFnServer = useServerFn(deleteTodo)

  const checkTodoFnServer = useServerFn(checkTodo)

  const countCompleted = todos.filter((todo) => !!todo.isCompleted).length

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <div className="text-2xl font-semibold">Todo List</div>
          <Badge>
            {countCompleted} of {todos.length} completed
          </Badge>
        </div>
        <Link to="/todos/new">
          <Button>
            <Plus /> Add Todo
          </Button>
        </Link>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead></TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Create On</TableHead>
            <TableHead className="w-0"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {todos.map((todo) => (
            <TableRow key={todo.id}>
              <TableCell>
                <Checkbox
                  checked={todo.isCompleted}
                  onCheckedChange={(checked) => {
                    startTransition(async () => {
                      await checkTodoFnServer({
                        data: { id: todo.id, isComplete: Boolean(checked) },
                      })
                      router.invalidate()
                    })
                  }}
                />
              </TableCell>
              <TableCell
                className={cn(
                  'font-medium',
                  todo.isCompleted && 'text-muted-foreground line-through',
                )}
              >
                {todo.name}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(todo.createdAt)}
              </TableCell>
              <TableCell>
                <div className="flex gap-2 items-center">
                  <Button variant={'ghost'} size={'sm'} asChild>
                    <Link to="/todos/$id/edit" params={{ id: todo.id }}>
                      <SquarePen />
                    </Link>
                  </Button>
                  <ActionButton
                    action={async () => {
                      const res = await deleteFnServer({
                        data: { id: todo.id },
                      })
                      router.invalidate()
                      return res
                    }}
                    variant="ghostDestructive"
                    size="icon-sm"
                  >
                    <Trash2Icon />
                  </ActionButton>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function formatDate(date: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
  })

  return formatter.format(date)
}
