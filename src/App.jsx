import { useEffect, useState } from 'react'
import { getMovie, searchMovies } from './api/omdb'
import { useDebounce } from './hooks/useDebounce'
import './App.css'

const FAVORITES_KEY = 'framefinder-favorites'

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch (error) {
    console.error('Could not read saved favorites.', error)
    return []
  }
}

function Poster({ movie, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (!movie.Poster || movie.Poster === 'N/A' || failed) {
    return (
      <div className={`poster-fallback ${className}`} aria-label="Poster unavailable">
        <span aria-hidden="true">✳</span>
        <small>NO POSTER</small>
      </div>
    )
  }

  const posterUrl = movie.Poster.replace(/\._V1_SX\d+\.jpg$/, '._V1_SX900.jpg')

  return (
    <img
      className={`poster-image ${className}`}
      src={posterUrl}
      alt={`${movie.Title} poster`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function MovieCard({ movie, isFavorite, onFavorite, onOpen }) {
  return (
    <article className="movie-card">
      <button
        className="movie-card-open"
        type="button"
        onClick={() => onOpen(movie)}
        aria-label={`View details for ${movie.Title}`}
      >
        <div className="poster-wrap">
          <Poster movie={movie} />
          <span className="poster-type">{movie.Type || 'Movie'}</span>
        </div>
        <div className="movie-card-copy">
          <div className="movie-card-title">
            <h3>{movie.Title}</h3>
            <span>{movie.Year}</span>
          </div>
          <span className="details-hint">View details <span aria-hidden="true">↗</span></span>
        </div>
      </button>
      <button
        className={`favorite-toggle ${isFavorite ? 'is-favorite' : ''}`}
        type="button"
        onClick={() => onFavorite(movie)}
        aria-label={`${isFavorite ? 'Remove' : 'Add'} ${movie.Title} ${isFavorite ? 'from' : 'to'} favorites`}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 20.2 4.7 13a4.8 4.8 0 0 1 6.8-6.8l.5.5.5-.5a4.8 4.8 0 0 1 6.8 6.8L12 20.2Z" />
        </svg>
      </button>
    </article>
  )
}

function Rating({ label, value }) {
  return (
    <div className="rating-item">
      <span>{label}</span>
      <strong>{value && value !== 'N/A' ? value : 'Not rated'}</strong>
    </div>
  )
}

function MovieDetails({ movie, onClose, isFavorite, onFavorite }) {
  const [details, setDetails] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    getMovie(movie.imdbID, { signal: controller.signal })
      .then(setDetails)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [movie.imdbID])

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const ratings = details?.Ratings || []
  const ratingValue = (source) => ratings.find((rating) => rating.Source === source)?.Value

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="details-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close movie details">×</button>
        <div className="details-poster"><Poster movie={movie} /></div>
        <div className="details-content">
          <div className="detail-eyebrow">{details?.Rated || movie.Type || 'FEATURE'}</div>
          <h2 id="modal-title">{details?.Title || movie.Title}</h2>
          <div className="detail-meta">
            <span>{details?.Year || movie.Year}</span>
            {details?.Runtime && details.Runtime !== 'N/A' && <span>{details.Runtime}</span>}
            {details?.Genre && details.Genre !== 'N/A' && <span>{details.Genre}</span>}
          </div>
          <p className="detail-plot">
            {loading ? 'Loading the full story…' : error ? error : details?.Plot || 'No plot summary is available.'}
          </p>
          <div className="credits">
            <p><span>DIRECTOR</span><strong>{details?.Director && details.Director !== 'N/A' ? details.Director : 'Not available'}</strong></p>
            <p><span>CAST</span><strong>{details?.Actors && details.Actors !== 'N/A' ? details.Actors : 'Not available'}</strong></p>
          </div>
          <div className="rating-list">
            <Rating label="IMDb" value={ratingValue('Internet Movie Database')} />
            <Rating label="Rotten Tomatoes" value={ratingValue('Rotten Tomatoes')} />
            <Rating label="Metacritic" value={ratingValue('Metacritic')} />
          </div>
          <button
            type="button"
            className={`button button-primary modal-favorite ${isFavorite ? 'saved' : ''}`}
            onClick={() => onFavorite(movie)}
          >
            <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
            {isFavorite ? 'Saved to favorites' : 'Add to favorites'}
          </button>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [query, setQuery] = useState('Dune')
  const debouncedQuery = useDebounce(query.trim(), 500)
  const [activeView, setActiveView] = useState('search')
  const [page, setPage] = useState(1)
  const [results, setResults] = useState([])
  const [totalResults, setTotalResults] = useState(0)
  const [completedRequestKey, setCompletedRequestKey] = useState('')
  const [requestError, setRequestError] = useState(null)
  const [retryToken, setRetryToken] = useState(0)
  const [favorites, setFavorites] = useState(readFavorites)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [storageError, setStorageError] = useState('')
  const totalPages = Math.ceil(totalResults / 10)
  const shownMovies = activeView === 'favorites' ? favorites : results
  const requestKey = JSON.stringify([debouncedQuery, page, retryToken])
  const loading = activeView === 'search' && completedRequestKey !== requestKey
  const error = requestError?.key === requestKey ? requestError.message : ''

  useEffect(() => {
    if (activeView !== 'search') return undefined

    const controller = new AbortController()

    searchMovies(debouncedQuery, page, { signal: controller.signal })
      .then(({ movies, total }) => {
        setResults(movies)
        setTotalResults(total)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setResults([])
          setTotalResults(0)
          setRequestError({ key: requestKey, message: requestError.message })
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCompletedRequestKey(requestKey)
      })

    return () => controller.abort()
  }, [activeView, debouncedQuery, page, retryToken, requestKey])

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    } catch (storageWriteError) {
      console.error('Could not save favorites.', storageWriteError)
      // oxlint-disable-next-line react/set-state-in-effect -- surface persistence errors to the user
      setStorageError('Favorites could not be saved in this browser.')
    }
  }, [favorites])

  function toggleFavorite(movie) {
    setStorageError('')
    setFavorites((current) => current.some((item) => item.imdbID === movie.imdbID)
      ? current.filter((item) => item.imdbID !== movie.imdbID)
      : [...current, {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Type: movie.Type,
        Poster: movie.Poster,
      }])
  }

  function changeQuery(value) {
    setQuery(value)
    setPage(1)
  }

  function openSearch() {
    setActiveView('search')
    setRetryToken((current) => current + 1)
  }

  const favoriteIds = new Set(favorites.map((movie) => movie.imdbID))

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" onClick={(event) => {
          event.preventDefault()
          openSearch()
        }} aria-label="Frame Finder home">
          <span className="brand-mark">F<span>.</span></span>
          <span className="brand-name">FRAME<span>FINDER</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={activeView === 'search' ? 'nav-link active' : 'nav-link'} type="button" onClick={openSearch}>Discover</button>
          <button className={activeView === 'favorites' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setActiveView('favorites')}>
            My watchlist <span className="favorite-count">{favorites.length}</span>
          </button>
        </nav>
        <span className="header-note"><span className="status-dot" /> YOUR NEXT FAVORITE IS OUT THERE</span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> THE BIG SCREEN, IN YOUR POCKET</div>
          <h1>Find a film<br />worth <em>feeling.</em></h1>
          <p>A little inspiration for your next movie night.<br className="desktop-break" /> Search the stories that stay with you.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="art-sun" />
          <div className="art-caption"><span>NO. 010</span><span>THE MOVIE INDEX</span></div>
          <div className="art-vertical">A GOOD STORY NEVER REALLY ENDS</div>
        </div>
        <div className="hero-number">01<span> / 10</span></div>
      </section>

      <section className="library-section" aria-label="Movie collection">
        <div className="section-topline">
          <div className="section-heading">
            <span className="section-index">{activeView === 'search' ? '01' : '02'} / COLLECTION</span>
            <h2>{activeView === 'favorites' ? 'Your watchlist' : 'The movie index'}<span className="heading-period">.</span></h2>
          </div>
          {activeView === 'search' && (
            <label className="search-field">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
              <input
                type="search"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder="Search a title, a feeling, a favorite…"
                aria-label="Search movies"
              />
              <kbd>↵</kbd>
            </label>
          )}
        </div>

        <div className="results-bar">
          <p>{activeView === 'favorites'
            ? `${favorites.length} saved ${favorites.length === 1 ? 'film' : 'films'}`
            : query.trim() ? <>SHOWING {totalResults ? <strong>{totalResults}</strong> : '0'} {totalResults === 1 ? 'RESULT' : 'RESULTS'} FOR <strong>“{debouncedQuery || query}”</strong></> : 'SEARCH FOR A MOVIE TO GET STARTED'}</p>
          {activeView === 'search' && <span className="results-note">POWERED BY OMDb <span>↗</span></span>}
        </div>

        {storageError && <p className="storage-message" role="status">{storageError}</p>}

        {loading && activeView === 'search' ? (
          <div className="loading-state" role="status"><span className="loader" /> Finding your next favorite…</div>
        ) : error && activeView === 'search' ? (
          <div className="empty-state">
            <span className="empty-symbol">!</span>
            <h3>We hit a small plot twist.</h3>
            <p>{error}</p>
            <button type="button" className="button button-outline" onClick={() => setRetryToken((current) => current + 1)}>Try again</button>
          </div>
        ) : shownMovies.length > 0 ? (
          <div className="movie-grid">
            {shownMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={favoriteIds.has(movie.imdbID)}
                onFavorite={toggleFavorite}
                onOpen={setSelectedMovie}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-symbol">{activeView === 'favorites' ? '♡' : '⌕'}</span>
            <h3>{activeView === 'favorites' ? 'Your watchlist is a blank reel.' : 'No films found this time.'}</h3>
            <p>{activeView === 'favorites'
              ? 'Save a few favorites and they’ll be waiting here for movie night.'
              : 'Try another title or check the spelling and search again.'}</p>
            {activeView === 'favorites' && <button type="button" className="button button-outline" onClick={openSearch}>Explore films <span>↗</span></button>}
          </div>
        )}

        {activeView === 'search' && !loading && !error && totalPages > 1 && (
          <nav className="pagination" aria-label="Movie search pages">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>← <span>Previous</span></button>
            <div className="page-numbers">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                const start = Math.min(Math.max(1, page - 2), totalPages - 4)
                const pageNumber = totalPages <= 5 ? index + 1 : start + index
                return (
                  <button
                    type="button"
                    key={pageNumber}
                    className={page === pageNumber ? 'current' : ''}
                    aria-current={page === pageNumber ? 'page' : undefined}
                    onClick={() => setPage(pageNumber)}
                  >{String(pageNumber).padStart(2, '0')}</button>
                )
              })}
            </div>
            <span className="page-total">OF {String(totalPages).padStart(2, '0')}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages}><span>Next</span> →</button>
          </nav>
        )}
      </section>

      <footer className="site-footer">
        <a className="footer-brand" href="#" onClick={(event) => event.preventDefault()}>FRAME<span>.</span>FINDER</a>
        <p>MADE FOR PEOPLE WHO LOVE A GOOD STORY.</p>
        <span>ASSIGNMENT 10 <span className="footer-dot">•</span> 2026</span>
      </footer>

      {selectedMovie && (
        <MovieDetails
          key={selectedMovie.imdbID}
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          isFavorite={favoriteIds.has(selectedMovie.imdbID)}
          onFavorite={toggleFavorite}
        />
      )}
    </main>
  )
}

export default App
