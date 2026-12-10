import '@testing-library/jest-dom'
import { expect, test, vi } from 'vitest'
import { render, getQueriesForElement } from '@lynx-js/react/testing-library'

import { App } from '../App.js'

test('App renders hero content', async () => {
  const onMounted = vi.fn()

  render(<App onMounted={onMounted} />)

  expect(onMounted).toBeCalledTimes(1)

  const { findByText } = getQueriesForElement(elementTree.root!)
  const title = await findByText('Fit Flow')
  expect(title).toBeInTheDocument()
})
