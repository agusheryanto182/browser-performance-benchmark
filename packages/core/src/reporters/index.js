/**
 * Report generators — pure / Node-safe string exporters.
 */

export { normalizeReportOptions } from './reportOptions.js'
export { generateJSON } from './jsonReporter.js'
export { generateMarkdown } from './markdownReporter.js'
export { generateNotion } from './notionReporter.js'
export { generateHTML, escapeHtml } from './htmlReporter.js'
