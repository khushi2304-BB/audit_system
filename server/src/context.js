import { AsyncLocalStorage } from 'node:async_hooks';

// Per-request context (acting user + IP) so Mongoose hooks can record who did what.
export const als = new AsyncLocalStorage();
export const getContext = () => als.getStore() || {};
