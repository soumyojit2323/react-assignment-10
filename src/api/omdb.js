const API_URL = 'https://www.omdbapi.com/'
const API_KEY = import.meta.env.VITE_OMDB_API_KEY?.trim()

const mockMovies = [
  {
    imdbID: 'tt15239678',
    Title: 'Dune: Part Two',
    Year: '2024',
    Type: 'movie',
    Poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    Genre: 'Action, Adventure, Drama',
    Runtime: '166 min',
    Director: 'Denis Villeneuve',
    Actors: 'Timothée Chalamet, Zendaya, Rebecca Ferguson',
    Plot: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.5/10' },
      { Source: 'Rotten Tomatoes', Value: '92%' },
      { Source: 'Metacritic', Value: '79/100' },
    ],
  },
  {
    imdbID: 'tt0087182',
    Title: 'Dune',
    Year: '1984',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Action, Adventure, Sci-Fi',
    Runtime: '137 min',
    Director: 'David Lynch',
    Actors: 'Kyle MacLachlan, Virginia Madsen, Francesca Annis',
    Plot: 'A young nobleman leads a desert tribe in a revolt against the emperor and the forces that control their planet.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '6.3/10' },
      { Source: 'Rotten Tomatoes', Value: '36%' },
      { Source: 'Metacritic', Value: '41/100' },
    ],
  },
  {
    imdbID: 'tt1160419',
    Title: 'Dune',
    Year: '2000',
    Type: 'series',
    Poster: 'N/A',
    Genre: 'Adventure, Drama, Sci-Fi',
    Runtime: '265 min',
    Director: 'John Harrison',
    Actors: 'William Hurt, Alec Newman, Saskia Reeves',
    Plot: 'On a desert planet, a messiah rises among the Fremen as rival houses struggle for control of the spice.',
    Rated: 'TV-14',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '7.0/10' },
      { Source: 'Rotten Tomatoes', Value: '84%' },
    ],
  },
  {
    imdbID: 'tt2543164',
    Title: 'Arrival',
    Year: '2016',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Drama, Mystery, Sci-Fi',
    Runtime: '116 min',
    Director: 'Denis Villeneuve',
    Actors: 'Amy Adams, Jeremy Renner, Forest Whitaker',
    Plot: 'A linguist works with the military to communicate with alien visitors and discover their purpose on Earth.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '7.9/10' },
      { Source: 'Rotten Tomatoes', Value: '94%' },
      { Source: 'Metacritic', Value: '81/100' },
    ],
  },
  {
    imdbID: 'tt1375666',
    Title: 'Inception',
    Year: '2010',
    Type: 'movie',
    Poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    Genre: 'Action, Adventure, Sci-Fi',
    Runtime: '148 min',
    Director: 'Christopher Nolan',
    Actors: 'Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page',
    Plot: 'A skilled thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.8/10' },
      { Source: 'Rotten Tomatoes', Value: '87%' },
      { Source: 'Metacritic', Value: '74/100' },
    ],
  },
  {
    imdbID: 'tt0468569',
    Title: 'The Dark Knight',
    Year: '2008',
    Type: 'movie',
    Poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    Genre: 'Action, Crime, Drama',
    Runtime: '152 min',
    Director: 'Christopher Nolan',
    Actors: 'Christian Bale, Heath Ledger, Aaron Eckhart',
    Plot: 'Batman faces the Joker, a criminal mastermind who wants to plunge Gotham City into anarchy.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.0/10' },
      { Source: 'Rotten Tomatoes', Value: '94%' },
      { Source: 'Metacritic', Value: '84/100' },
    ],
  },
  {
    imdbID: 'tt0816692',
    Title: 'Interstellar',
    Year: '2014',
    Type: 'movie',
    Poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    Genre: 'Adventure, Drama, Sci-Fi',
    Runtime: '169 min',
    Director: 'Christopher Nolan',
    Actors: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
    Plot: 'A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.7/10' },
      { Source: 'Rotten Tomatoes', Value: '73%' },
      { Source: 'Metacritic', Value: '74/100' },
    ],
  },
  {
    imdbID: 'tt0109830',
    Title: 'Forrest Gump',
    Year: '1994',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Drama, Romance',
    Runtime: '142 min',
    Director: 'Robert Zemeckis',
    Actors: 'Tom Hanks, Robin Wright, Gary Sinise',
    Plot: 'The presidencies of Kennedy and Johnson unfold through the perspective of an Alabama man with a kind heart.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.8/10' },
      { Source: 'Rotten Tomatoes', Value: '75%' },
      { Source: 'Metacritic', Value: '82/100' },
    ],
  },
  {
    imdbID: 'tt0107290',
    Title: 'Jurassic Park',
    Year: '1993',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Action, Adventure, Sci-Fi',
    Runtime: '127 min',
    Director: 'Steven Spielberg',
    Actors: 'Sam Neill, Laura Dern, Jeff Goldblum',
    Plot: 'A theme park with living dinosaurs becomes a fight for survival when its security systems fail.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.2/10' },
      { Source: 'Rotten Tomatoes', Value: '91%' },
      { Source: 'Metacritic', Value: '68/100' },
    ],
  },
  {
    imdbID: 'tt0133093',
    Title: 'The Matrix',
    Year: '1999',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Action, Sci-Fi',
    Runtime: '136 min',
    Director: 'Lana Wachowski, Lilly Wachowski',
    Actors: 'Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss',
    Plot: 'A computer hacker learns the world he knows is a simulation and joins a rebellion against its creators.',
    Rated: 'R',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.7/10' },
      { Source: 'Rotten Tomatoes', Value: '83%' },
      { Source: 'Metacritic', Value: '73/100' },
    ],
  },
  {
    imdbID: 'tt0110912',
    Title: 'Pulp Fiction',
    Year: '1994',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Crime, Drama',
    Runtime: '154 min',
    Director: 'Quentin Tarantino',
    Actors: 'John Travolta, Uma Thurman, Samuel L. Jackson',
    Plot: 'The lives of two mob hitmen, a boxer, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    Rated: 'R',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.9/10' },
      { Source: 'Rotten Tomatoes', Value: '92%' },
      { Source: 'Metacritic', Value: '95/100' },
    ],
  },
  {
    imdbID: 'tt0068646',
    Title: 'The Godfather',
    Year: '1972',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Crime, Drama',
    Runtime: '175 min',
    Director: 'Francis Ford Coppola',
    Actors: 'Marlon Brando, Al Pacino, James Caan',
    Plot: 'The aging patriarch of a crime dynasty transfers control of his empire to his reluctant son.',
    Rated: 'R',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.2/10' },
      { Source: 'Rotten Tomatoes', Value: '97%' },
      { Source: 'Metacritic', Value: '100/100' },
    ],
  },
  {
    imdbID: 'tt0111161',
    Title: 'The Shawshank Redemption',
    Year: '1994',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Drama',
    Runtime: '142 min',
    Director: 'Frank Darabont',
    Actors: 'Tim Robbins, Morgan Freeman, Bob Gunton',
    Plot: 'Two imprisoned men bond over decades, finding solace and redemption through acts of common decency.',
    Rated: 'R',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.3/10' },
      { Source: 'Rotten Tomatoes', Value: '89%' },
      { Source: 'Metacritic', Value: '82/100' },
    ],
  },
  {
    imdbID: 'tt0120737',
    Title: 'The Lord of the Rings: The Fellowship of the Ring',
    Year: '2001',
    Type: 'movie',
    Poster: 'N/A',
    Genre: 'Adventure, Drama, Fantasy',
    Runtime: '178 min',
    Director: 'Peter Jackson',
    Actors: 'Elijah Wood, Ian McKellen, Orlando Bloom',
    Plot: 'A young hobbit begins a perilous journey to destroy a powerful ring and protect Middle-earth.',
    Rated: 'PG-13',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.9/10' },
      { Source: 'Rotten Tomatoes', Value: '91%' },
      { Source: 'Metacritic', Value: '92/100' },
    ],
  },
]

function waitForMock(signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The request was aborted.', 'AbortError'))
      return
    }

    const timeoutId = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, 320)
    const onAbort = () => {
      window.clearTimeout(timeoutId)
      reject(new DOMException('The request was aborted.', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

async function requestOMDb(params, signal) {
  const url = new URL(API_URL)
  url.search = new URLSearchParams({ apikey: API_KEY, ...params })
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`OMDb request failed (${response.status}). Please try again.`)

  const data = await response.json()
  if (data.Response === 'False') throw new Error(data.Error || 'OMDb could not find that movie.')
  return data
}

export async function searchMovies(query, page = 1, { signal } = {}) {
  if (!query.trim()) return { movies: [], total: 0 }

  if (API_KEY) {
    try {
      const data = await requestOMDb({ s: query, page: String(page) }, signal)
      return { movies: data.Search || [], total: Number(data.totalResults) || 0 }
    } catch (error) {
      if (error.message === 'Movie not found!') return { movies: [], total: 0 }
      throw error
    }
  }

  await waitForMock(signal)
  const normalizedQuery = query.toLowerCase()
  const matches = mockMovies.filter((movie) => (
    `${movie.Title} ${movie.Year} ${movie.Genre} ${movie.Plot}`.toLowerCase().includes(normalizedQuery)
  ))
  const start = (page - 1) * 10
  return {
    movies: matches.slice(start, start + 10).map((movie) => ({
      imdbID: movie.imdbID,
      Title: movie.Title,
      Year: movie.Year,
      Type: movie.Type,
      Poster: movie.Poster,
    })),
    total: matches.length,
  }
}

export async function getMovie(imdbID, { signal } = {}) {
  if (API_KEY) return requestOMDb({ i: imdbID, plot: 'full' }, signal)
  await waitForMock(signal)
  const movie = mockMovies.find((item) => item.imdbID === imdbID)
  if (!movie) throw new Error('Movie details are unavailable in demo mode.')
  return movie
}
