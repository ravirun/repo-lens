import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import App from './App'

beforeEach(() => {
    localStorage.clear()
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('filters demo repositories and restores them on clear', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const clearButton = screen.getByRole('button', {
        name: /clear search/i,
    })

    expect(clearButton).toBeDisabled()

    const search = screen.getByRole('searchbox', {
        name: 'Search repositories',
    })

    await user.type(search, ' REACT ')

    expect(clearButton).toBeEnabled()



    expect(
        screen.getByRole('heading', { name: 'react-practice' })
    ).toBeInTheDocument()

    expect(
        screen.queryByRole('heading', { name: 'demo-repo' })
    ).not.toBeInTheDocument()

    await user.click(clearButton)

    expect(search).toHaveValue('')

    expect(clearButton).toBeDisabled()

    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(fetchMock).not.toHaveBeenCalled()
})


test('shows no results for an unmatched search', async () => {
    const user = userEvent.setup()
    render(<App />)

    const search = screen.getByRole('searchbox', {
        name: 'Search repositories',
    })

    await user.type(search, ' ZZZZ ')

    expect(screen.getByRole('status')).toHaveTextContent(
        'No repositories found for " ZZZZ ".'
    )

    expect(search).toHaveValue(' ZZZZ ')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
})

test('shows an error for an invalid repository path', async () => {

    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const input = screen.getByRole('textbox', {
        name: 'GitHub repository (owner/repo)',
    })

    await user.clear(input)
    await user.type(input, 'facebook')
    await user.click(
        screen.getByRole('button', { name: 'Load repository' })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
        'Enter a repository as owner/repo.'
    )
    expect(fetchMock).not.toHaveBeenCalled()
})


test('loads and displays a repository', async () => {
    const user = userEvent.setup()

    const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
            id: 123,
            full_name: 'sample-owner/sample-repo',
            name: 'sample-repo',
            description: 'Synthetic test repository',
            stargazers_count: 7,
        }),
    })

    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const input = screen.getByRole('textbox', {
        name: 'GitHub repository (owner/repo)',
    })

    await user.clear(input)
    await user.type(input, 'sample-owner/sample-repo')
    await user.click(
        screen.getByRole('button', { name: 'Load repository' })
    )

    expect(
        await screen.findByRole('heading', { name: 'sample-repo' })
    ).toBeInTheDocument()

    expect(screen.getByText('Synthetic test repository'))
        .toBeInTheDocument()

    expect(screen.getByText('Stars: 7')).toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
        'https://api.github.com/repos/sample-owner/sample-repo'
    )
})

test('shows a not-found message for a 404 response', async () => {
    const user = userEvent.setup()

    const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
    })

    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    await user.click(
        screen.getByRole('button', { name: 'Load repository' })
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Repository not found.'
    )

    expect(
        screen.getByRole('button', { name: 'Load repository' })
    ).toBeEnabled()

    expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('handles a rejected network request', async () => {
    const user = userEvent.setup()

    const fetchMock = vi.fn().mockRejectedValue(
        new Error('Network unavailable')
    )

    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    await user.click(
        screen.getByRole('button', { name: 'Load repository' })
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Network unavailable'
    )

    expect(
        screen.getByRole('button', { name: 'Load repository' })
    ).toBeEnabled()

    expect(
        screen.queryByText('Loading repository…')
    ).not.toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('restores a saved favorite and saves its removal', async () => {
    const user = userEvent.setup()

    const savedRepository = {
        id: 123,
        fullName: 'sample-owner/saved-repo',
        name: 'saved-repo',
        description: null,
        stars: 0,
    }

    localStorage.setItem(
        'repolens-favorites',
        JSON.stringify([savedRepository])
    )

    render(<App />)

    expect(
        screen.getByRole('heading', { name: 'saved-repo' })
    ).toBeInTheDocument()

    expect(screen.getByText('Favorites: 1')).toBeInTheDocument()

    await user.click(
        screen.getByRole('button', { name: 'Remove from favorites' })
    )

    expect(
        screen.queryByRole('heading', { name: 'saved-repo' })
    ).not.toBeInTheDocument()

    expect(screen.getByText('No favorites yet.')).toBeInTheDocument()

    expect(
        JSON.parse(localStorage.getItem('repolens-favorites'))
    ).toEqual([])
})


test('handles invalid JSON in saved favorites', () => {
    localStorage.setItem('repolens-favorites', 'hello')

    render(<App />)

    expect(
        screen.getByText('No favorites yet.')
    ).toBeInTheDocument()
})


test('clears whitespace from the search input', async ()=>{
const user = userEvent.setup()
  render(<App />)

const searchInput = screen.getByRole('searchbox', {
  name: 'Search repositories',
})
const clearButton = screen.getByRole('button', {
  name: 'clear search',
})
await user.type(searchInput, '   ')
expect(clearButton).toBeEnabled()
await user.click(clearButton)

expect(searchInput).toHaveValue("")
})