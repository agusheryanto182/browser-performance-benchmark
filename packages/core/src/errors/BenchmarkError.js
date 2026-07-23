/**
 * Base error for the benchmark library.
 * Subclasses carry stable `code` values for callers and tests.
 */
export class BenchmarkError extends Error {
  /**
   * @param {string} message
   * @param {string} code
   */
  constructor(message, code) {
    super(message)
    this.name = 'BenchmarkError'
    /** @type {string} */
    this.code = code
  }
}

/** Thrown when start() is called while already collecting. */
export class AlreadyStartedError extends BenchmarkError {
  /**
   * @param {string} [message]
   */
  constructor(message = 'Benchmark already started. Call stop() or reset() first.') {
    super(message, 'ALREADY_STARTED')
    this.name = 'AlreadyStartedError'
  }
}

/** Thrown when stop() / export methods need an active or prior session. */
export class NotStartedError extends BenchmarkError {
  /**
   * @param {string} [message]
   */
  constructor(message = 'Benchmark has not been started.') {
    super(message, 'NOT_STARTED')
    this.name = 'NotStartedError'
  }
}

/** Thrown when a required browser/DOM API is missing for an operation. */
export class UnsupportedEnvironmentError extends BenchmarkError {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message, 'UNSUPPORTED_ENVIRONMENT')
    this.name = 'UnsupportedEnvironmentError'
  }
}

/** Thrown when startNavigation() is called while a segment is already open. */
export class NavigationAlreadyStartedError extends BenchmarkError {
  /**
   * @param {string} [message]
   */
  constructor(
    message = 'SPA navigation already started. Call stopNavigation() before starting another.',
  ) {
    super(message, 'NAVIGATION_ALREADY_STARTED')
    this.name = 'NavigationAlreadyStartedError'
  }
}

/** Thrown when stopNavigation() is called without an open segment. */
export class NavigationNotStartedError extends BenchmarkError {
  /**
   * @param {string} [message]
   */
  constructor(message = 'SPA navigation has not been started. Call startNavigation() first.') {
    super(message, 'NAVIGATION_NOT_STARTED')
    this.name = 'NavigationNotStartedError'
  }
}
