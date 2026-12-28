import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom does not implement modal presentation. Real focus trapping and
// Escape behavior are covered by the browser suite.
HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function () {
  this.open = false
}

afterEach(cleanup)
