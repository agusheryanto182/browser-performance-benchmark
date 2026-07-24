/**
 * Resolve paths to built automation artifacts.
 */

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))

/** Repo root (adapters/playwright/src → ../../..) */
export const REPO_ROOT = path.resolve(here, '../../..')

/** Built page-runner IIFE (produced by npm run build). */
export const PAGE_RUNNER_IIFE = path.join(
  REPO_ROOT,
  'adapters/playwright/dist/bpb-page-runner.iife.js',
)
