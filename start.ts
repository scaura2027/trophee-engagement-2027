import { createCsrfMiddleware, createStart } from '@tanstack/react-start'
import { plainValidationErrors } from '#/lib/plain-validation-errors.ts'

export const startInstance = createStart(() => ({
  requestMiddleware: [
    createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' }),
  ],
  functionMiddleware: [plainValidationErrors],
}))
