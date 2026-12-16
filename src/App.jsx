import './App.css'
import RepositoryCard from './RepositoryCard'
import { useEffect, useState } from 'react'



function isValidFavorite(repo) {
  return (
    repo !== null &&
    typeof repo === 'object' &&
    Number.isSafeInteger(repo.id) &&
    repo.id > 0 &&
    typeof repo.fullName === 'string' &&
    typeof repo.name === 'string' &&
    (repo.description === null ||
      typeof repo.description === 'string') &&
    Number.isSafeInteger(repo.stars) &&
    repo.stars >= 0
  )
}

function readSavedFavorites() {
  try {
    const saved = localStorage.getItem('repolens-favorites')

    if (saved === null) {
      return []
    }

    const parsed = JSON.parse(saved)

    if (!Array.isArray(parsed) || !parsed.every(isValidFavorite)) {
      return []
    }

    const uniqueFavorites = new Map(
      parsed.map((repo) => [repo.id, repo])
    )

    return [...uniqueFavorites.values()]
  } catch {
    return []
  }
}

function App() {

  const appName = 'RepoLens'
  const repository = {
    name: 'demo-repo',
    description: 'A demo repository for learning React',
    stars: 12,

  }
  const secondRepository = {
    name: 'react-practice',
    description: 'A demo repository for learning React',
    stars: 25,

  }
  const thirdRepository = {
    name: 'demo obejct',
    description: 'A demo repository for learning demo',
    stars: 45,

  }
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [repositoryPath, setRepositoryPath] = useState('facebook/react')
  const [favorites, setFavorites] = useState(readSavedFavorites)
  const repositories = [repository, secondRepository, thirdRepository]
  const [loadedRepository, setLoadedRepository] = useState(null)
  const filteredRepositories = repositories.filter((repo) =>
    repo.name.toLowerCase().includes(search.toLowerCase().trim())
  )
  function addFavorite() {
    if (!loadedRepository) {
      return
    }

    setFavorites((previousFavorites) => {
      const alreadySaved = previousFavorites.some(
        (repo) => repo.id === loadedRepository.id
      )

      if (alreadySaved) {
        return previousFavorites
      }

      return [...previousFavorites, loadedRepository]
    })
  }
  function removeFavorite(repositoryId) {
    setFavorites((previousFavorites) =>
      previousFavorites.filter((repo) => repo.id !== repositoryId)
    )
  }
  async function loadRepository(event) {
    event.preventDefault()
    if (isLoading) {
      return
    }
    setErrorMessage('')
    setLoadedRepository(null)

    const path = repositoryPath.trim()
    const parts = path.split('/')
    if (
      parts.length !== 2 ||
      parts.some((part) => !part || /\s/.test(part))
    ) {
      setErrorMessage('Enter a repository as owner/repo.')
      return
    }

    const [owner, repoName] = parts
    setIsLoading(true)
    try {
      const response = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}`
      )
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Repository not found.`)
        } else {
          throw new Error(`Request failed: ${response.status}`)
        }
      }
      const data = await response.json()
      setLoadedRepository({
        id: data.id,
        fullName: data.full_name,
        name: data.name,
        description: data.description,
        stars: data.stargazers_count,
      })
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
  try {
    localStorage.setItem(
      'repolens-favorites',
      JSON.stringify(favorites)
    )
  } catch {
    console.warn('Favorites could not be saved in this browser.')
  }
}, [favorites])

  return (
    <main className="repo-lens">
      <h1>{appName}</h1>
      <label htmlFor="repository-search">Search repositories</label>
      <input
        id="repository-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <button disabled={!search} onClick={() => setSearch("")}>
        clear search
      </button>
      <form onSubmit={loadRepository}>
        <label htmlFor="repository-path">
          GitHub repository (owner/repo)
        </label>
        <input
          id="repository-path"
          type="text"
          value={repositoryPath}
          onChange={(event) => setRepositoryPath(event.target.value)}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || repositoryPath.trim() === ''}>
          {isLoading ? 'Loading…' : 'Load repository'}
        </button>
      </form>
      {isLoading && <p role="status">Loading repository…</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {loadedRepository && (
        <>
          <RepositoryCard data={loadedRepository} />
          <button type="button" onClick={addFavorite}>
            Add to favorites
          </button>

        </>
      )}
      <p>Favorites: {favorites.length}</p>
      <h2>Favorite repositories</h2>

      {favorites.length === 0 && (
        <p>No favorites yet.</p>
      )}

      {favorites.map((repo) => (
  <div key={repo.id}>
    <RepositoryCard data={repo} />
    <button
      type="button"
      onClick={() => removeFavorite(repo.id)}
    >
      Remove from favorites
    </button>
  </div>
))}
      <p>You typed: {search}</p>
      {filteredRepositories.length === 0 && (
        <p role="status">No repositories found for "{search}".</p>
      )}
      {filteredRepositories.map((repo) => (
        <RepositoryCard key={repo.name} data={repo} />
      ))}

    </main>
  )
}



export default App
