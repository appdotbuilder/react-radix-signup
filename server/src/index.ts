import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';
import { signUpInputSchema, signInInputSchema } from './schema';
import { signUp } from './handlers/sign_up';
import { signIn } from './handlers/sign_in';
import { getUser } from './handlers/get_user';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),
  
  // User sign-up endpoint
  signUp: publicProcedure
    .input(signUpInputSchema)
    .mutation(({ input }) => signUp(input)),
  
  // User sign-in endpoint
  signIn: publicProcedure
    .input(signInInputSchema)
    .mutation(({ input }) => signIn(input)),
  
  // Get user by ID endpoint
  getUser: publicProcedure
    .input(z.number())
    .query(({ input }) => getUser(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();