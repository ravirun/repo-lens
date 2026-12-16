import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import RepositoryCard from './RepositoryCard'

afterEach(cleanup)

test('renders repository details including zero stars', () => {
  const repository = {
    name: 'test-repo',
    description: 'A repository used only for this test',
    stars: 0,
  }

  render(<RepositoryCard data={repository} />)

  expect(
    screen.getByRole('heading', { name: 'test-repo' })
  ).toBeInTheDocument()

  expect(
    screen.getByText('A repository used only for this test')
  ).toBeInTheDocument()

  expect(screen.getByText('Stars: 0')).toBeInTheDocument()
})

test('does not render a description paragraph when description is null', () => {
  const repository = {
    name: 'no-description-repo',
    description: null,
    stars: 0,
  }

  render(<RepositoryCard data={repository} />)

  const card = screen.getByRole('article')

  expect(
    screen.getByRole('heading', { name: 'no-description-repo' })
  ).toBeInTheDocument()

  expect(screen.getByText('Stars: 0')).toBeInTheDocument()
  expect(card.querySelectorAll('p')).toHaveLength(1)
})