import { useMemo, useState, useEffect, FormEvent } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || '';

type Photo = {
  id: string;
  url: string;
  alt: string;
  photographer: string;
  username?: string;
  tint: string;
  aspect: number;
};

const mockPhotos: Photo[] = [
  {
    id: 'm1',
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    alt: 'Misty ridge at sunrise',
    photographer: 'Annie Spratt',
    username: 'anniespratt',
    tint: '#e4e0da',
    aspect: 3 / 4
  },
  {
    id: 'm2',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80',
    alt: 'Concrete textures and light',
    photographer: 'Benjamin Voros',
    username: 'benjaminvoros',
    tint: '#ede9e4',
    aspect: 4 / 3
  },
  {
    id: 'm3',
    url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80',
    alt: 'Calm lake reflection',
    photographer: 'Nasa',
    username: 'nasa',
    tint: '#e5ebee',
    aspect: 16 / 10
  },
  {
    id: 'm4',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
    alt: 'Creative desk details',
    photographer: 'Blake Wisz',
    username: 'blakewisz',
    tint: '#efe9e2',
    aspect: 4 / 5
  },
  {
    id: 'm5',
    url: 'https://images.unsplash.com/photo-1473187983305-f615310e7daa?auto=format&fit=crop&w=900&q=80',
    alt: 'Desert dunes in motion',
    photographer: 'Eberhard Grossgasteiger',
    username: 'eberhardgross',
    tint: '#f0e6db',
    aspect: 3 / 5
  },
  {
    id: 'm6',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    alt: 'Soft terrain from above',
    photographer: 'USGS',
    username: 'usgs',
    tint: '#e6eef3',
    aspect: 5 / 4
  },
  {
    id: 'm7',
    url: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=900&q=80',
    alt: 'Modern interior with light',
    photographer: 'Jason Briscoe',
    username: 'jsnbrsc',
    tint: '#ece4de',
    aspect: 3 / 4
  },
  {
    id: 'm8',
    url: 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?auto=format&fit=crop&w=900&q=80',
    alt: 'City geometry and shadows',
    photographer: 'Herson Rodriguez',
    username: 'herson',
    tint: '#ede9e4',
    aspect: 4 / 5
  },
  {
    id: 'm9',
    url: 'https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=900&q=80',
    alt: 'Muted coastline lines',
    photographer: 'Ishan Seefromthesky',
    username: 'seefromthesky',
    tint: '#e8ecef',
    aspect: 16 / 9
  },
  {
    id: 'm10',
    url: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80',
    alt: 'Minimal architecture study',
    photographer: 'Jonas Jacobsson',
    username: 'jonasjacobsson',
    tint: '#efece6',
    aspect: 3 / 4
  },
  {
    id: 'm11',
    url: 'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=900&q=80',
    alt: 'Soft botanical textures',
    photographer: 'Kara Eads',
    username: 'karaeads',
    tint: '#e9ece7',
    aspect: 4 / 5
  },
  {
    id: 'm12',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80',
    alt: 'Concrete rhythm study',
    photographer: 'Benjamin Voros',
    username: 'benjaminvoros',
    tint: '#f1ede7',
    aspect: 5 / 4
  }
];

const normalize = (item: any): Photo => ({
  id: item.id,
  url: item.urls?.regular || item.urls?.small || '',
  alt: item.alt_description || item.description || 'Untitled',
  photographer: item.user?.name || 'Unknown',
  username: item.user?.username,
  tint: '#eef1f4',
  aspect: item.width && item.height ? item.width / item.height : 4 / 3
});

const maxColumns = 4;
const columnSize = 6;
const perPage = 30;
const maxPages = 4;
const targetCount = maxColumns * columnSize;

const mulberry32 = (seed: number) => {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffleSeeded = (list: Photo[], seed: number) => {
  const result = [...list];
  const rand = mulberry32(seed + 1);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const uniqueById = (list: Photo[]) => {
  const map = new Map<string, Photo>();
  list.forEach((item) => {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  });
  return Array.from(map.values());
};

const buildColumns = (list: Photo[], seed: number) => {
  const unique = uniqueById(list);
  if (!unique.length) {
    return [] as Photo[][];
  }

  const shuffled = shuffleSeeded(unique, seed);
  const count = Math.min(shuffled.length, targetCount);
  const columns: Photo[][] = Array.from({ length: maxColumns }, () => []);

  for (let i = 0; i < count; i += 1) {
    columns[i % maxColumns].push(shuffled[i]);
  }

  return columns.filter((column) => column.length > 0);
};

export default function App() {
  const [query, setQuery] = useState('');
  const [photos, setPhotos] = useState<Photo[]>(mockPhotos);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const tags = useMemo(
    () => ['Editorial', 'Architecture', 'Nature', 'Minimal', 'Portraits', 'Textures'],
    []
  );

  const fetchPhotos = async (searchQuery?: string) => {
    if (!API_BASE) {
      setPhotos(mockPhotos);
      return;
    }

    try {
      setLoading(true);
      const collected: Photo[] = [];

      for (let page = 1; page <= maxPages; page += 1) {
        const base = `${API_BASE}/api/photos?perPage=${perPage}&page=${page}`;
        const url = searchQuery
          ? `${base}&query=${encodeURIComponent(searchQuery)}`
          : base;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Unable to fetch images');
        }
        const data = await response.json();
        const batch = (data.results || []).map(normalize);
        collected.push(...batch);

        if (uniqueById(collected).length >= targetCount) {
          break;
        }
      }

      const unique = uniqueById(collected);
      setPhotos(unique.length ? unique : mockPhotos);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const carouselColumns = useMemo(() => buildColumns(photos, 1), [photos]);

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmed = query.trim();
    if (!trimmed) {
      if (API_BASE) {
        fetchPhotos();
      } else {
        setPhotos(mockPhotos);
      }
      return;
    }

    if (!API_BASE) {
      const filtered = mockPhotos.filter(
        (photo) =>
          photo.alt.toLowerCase().includes(trimmed.toLowerCase()) ||
          photo.photographer.toLowerCase().includes(trimmed.toLowerCase())
      );
      setPhotos(filtered.length ? filtered : mockPhotos);
      return;
    }

    await fetchPhotos(trimmed);
  };

  return (
    <div className="page">
      <nav className="nav">
        <div className="logo">
          <span className="logo-mark">O</span>
          Imaginate
        </div>
        <div className="nav-actions">
          <button className="ghost">Explore</button>
          <button className="ghost">Collections</button>
          <button className="solid">Sign in</button>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Minimal. Curated. Free.</p>
          <h1>
            Images that feel like a quiet splash -
            <span> ready for your next idea.</span>
          </h1>
          <p className="subtext">
            Imaginate blends the calm of editorial photography with the energy of a
            visual pinboard. Search freely, save what resonates.
          </p>
        </div>

        <form className="search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by mood, color, or subject"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="tags">
          {tags.map((tag) => (
            <button key={tag} className="tag" type="button">
              {tag}
            </button>
          ))}
        </div>
      </header>

      <section className="carousel">
        {loading && <p className="status">Loading curated visuals...</p>}
        {error && <p className="status error">{error}</p>}
        {!loading &&
          carouselColumns.map((column, columnIndex) => {
            const trackItems = column.concat(column);
            return (
              <div
                className={`carousel-column ${columnIndex % 2 === 0 ? 'down' : 'up'}`}
                key={`column-${columnIndex}`}
              >
                <div className="carousel-track">
                  {trackItems.map((photo, index) => (
                    <div
                      className="carousel-card"
                      key={`${photo.id}-${columnIndex}-${index}`}
                      style={{ background: photo.tint }}
                    >
                      <div className="carousel-media" style={{ aspectRatio: photo.aspect }}>
                        <img src={photo.url} alt={photo.alt} loading="lazy" />
                        <button className="save" aria-label="Favorite">
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 6 4 4 6.5 4c1.74 0 3.41.81 4.5 2.09C12.09 4.81 13.76 4 15.5 4 18 4 20 6 20 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
</button>
                      </div>
                      <div className="carousel-meta">
                        <div>
                          <p>{photo.alt}</p>
                          <span>by {photo.photographer}</span>
                        </div>
                        <button className="ghost small">View</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </section>

      <section className="cta">
        <div>
          <h2>Build your private moodboard.</h2>
          <p>
            Log in to save, group, and revisit the shots that spark your next project.
          </p>
        </div>
        <button className="solid">Create free account</button>
      </section>

      <footer className="footer">
        <p>Imaginate (c) 2026. Powered by Unsplash.</p>
        <div className="footer-links">
          <button className="ghost small">License</button>
          <button className="ghost small">API</button>
          <button className="ghost small">Contact</button>
        </div>
      </footer>
    </div>
  );
}
