import { useMemo, useState, useEffect, FormEvent } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || '';

type Photo = {
  id: string;
  url: string;
  rawUrl?: string;
  fullUrl?: string;
  alt: string;
  photographer: string;
  username?: string;
  tint: string;
  aspect: number;
  links?: {
    html?: string;
  };
};

const mockPhotos: Photo[] = [
  {
    id: 'm1',
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=max&w=1600&q=80',
    alt: 'Misty ridge at sunrise',
    photographer: 'Annie Spratt',
    username: 'anniespratt',
    tint: '#e4e0da',
    aspect: 3 / 4
  },
  {
    id: 'm2',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=max&w=1600&q=80',
    alt: 'Concrete textures and light',
    photographer: 'Benjamin Voros',
    username: 'benjaminvoros',
    tint: '#ede9e4',
    aspect: 4 / 3
  },
  {
    id: 'm3',
    url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=max&w=1600&q=80',
    alt: 'Calm lake reflection',
    photographer: 'Nasa',
    username: 'nasa',
    tint: '#e5ebee',
    aspect: 16 / 10
  },
  {
    id: 'm4',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=max&w=1600&q=80',
    alt: 'Creative desk details',
    photographer: 'Blake Wisz',
    username: 'blakewisz',
    tint: '#efe9e2',
    aspect: 4 / 5
  },
  {
    id: 'm5',
    url: 'https://images.unsplash.com/photo-1473187983305-f615310e7daa?auto=format&fit=max&w=1600&q=80',
    alt: 'Desert dunes in motion',
    photographer: 'Eberhard Grossgasteiger',
    username: 'eberhardgross',
    tint: '#f0e6db',
    aspect: 3 / 5
  },
  {
    id: 'm6',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=max&w=1600&q=80',
    alt: 'Soft terrain from above',
    photographer: 'USGS',
    username: 'usgs',
    tint: '#e6eef3',
    aspect: 5 / 4
  },
  {
    id: 'm7',
    url: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=max&w=1600&q=80',
    alt: 'Modern interior with light',
    photographer: 'Jason Briscoe',
    username: 'jsnbrsc',
    tint: '#ece4de',
    aspect: 3 / 4
  },
  {
    id: 'm8',
    url: 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?auto=format&fit=max&w=1600&q=80',
    alt: 'City geometry and shadows',
    photographer: 'Herson Rodriguez',
    username: 'herson',
    tint: '#ede9e4',
    aspect: 4 / 5
  },
  {
    id: 'm9',
    url: 'https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=max&w=1600&q=80',
    alt: 'Muted coastline lines',
    photographer: 'Ishan Seefromthesky',
    username: 'seefromthesky',
    tint: '#e8ecef',
    aspect: 16 / 9
  },
  {
    id: 'm10',
    url: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=max&w=1600&q=80',
    alt: 'Minimal architecture study',
    photographer: 'Jonas Jacobsson',
    username: 'jonasjacobsson',
    tint: '#efece6',
    aspect: 3 / 4
  },
  {
    id: 'm11',
    url: 'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=max&w=1600&q=80',
    alt: 'Soft botanical textures',
    photographer: 'Kara Eads',
    username: 'karaeads',
    tint: '#e9ece7',
    aspect: 4 / 5
  },
  {
    id: 'm12',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=max&w=1600&q=80',
    alt: 'Concrete rhythm study',
    photographer: 'Benjamin Voros',
    username: 'benjaminvoros',
    tint: '#f1ede7',
    aspect: 5 / 4
  }
];

const buildSizedUrl = (rawUrl: string, width: number) => {
  if (!rawUrl) {
    return '';
  }
  const joiner = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${joiner}w=${width}&q=80&auto=format&fit=max`;
};

const buildSrcSet = (rawUrl: string) => {
  const widths = [480, 720, 1024, 1400, 1800, 2200];
  return widths.map((width) => `${buildSizedUrl(rawUrl, width)} ${width}w`).join(', ');
};

const normalize = (item: any): Photo => ({
  id: item.id,
  rawUrl: item.urls?.raw || item.urls?.full || item.urls?.regular || '',
  fullUrl: item.urls?.full || item.urls?.raw || item.urls?.regular || '',
  url: item.urls?.raw
    ? buildSizedUrl(item.urls.raw, 1400)
    : item.urls?.regular || item.urls?.small || '',
  alt: item.alt_description || item.description || 'Untitled',
  photographer: item.user?.name || 'Unknown',
  username: item.user?.username,
  tint: '#eef1f4',
  aspect: item.width && item.height ? item.width / item.height : 4 / 3,
  links: item.links ? { html: item.links.html } : undefined
});

const perPage = 30;
const maxPages = 10;

const uniqueById = (list: Photo[]) => {
  const map = new Map<string, Photo>();
  list.forEach((item) => {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  });
  return Array.from(map.values());
};

const mergeUnique = (existing: Photo[], incoming: Photo[]) => {
  const map = new Map<string, Photo>();
  existing.forEach((item) => map.set(item.id, item));
  incoming.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
};

export default function App() {
  const [query, setQuery] = useState('');
  const [photos, setPhotos] = useState<Photo[]>(mockPhotos);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [activeQuery, setActiveQuery] = useState('');
  const [selected, setSelected] = useState<Photo | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState('jpg');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [filtering, setFiltering] = useState(false);

  const skeletonHeights = [220, 300, 170, 260, 190, 340, 240, 180, 280, 210, 260, 195];

  const tags = useMemo(
    () => [
      { label: 'Top Trends', query: '' },
      { label: 'Fashion', query: 'fashion editorial' },
      { label: 'Men', query: 'men style' },
      { label: 'Women', query: 'women fashion' },
      { label: 'Street Style', query: 'street style' },
      { label: 'Pets', query: 'pets' },
      { label: 'Travel', query: 'travel' },
      { label: 'Architecture', query: 'architecture' },
      { label: 'Food', query: 'food styling' },
      { label: 'Nature', query: 'nature' },
      { label: 'Tech', query: 'technology' },
      { label: 'Interiors', query: 'interior design' }
    ],
    []
  );

  const fetchPage = async (nextPage: number, searchQuery: string, append: boolean) => {
    if (!API_BASE) {
      setPhotos(mockPhotos);
      setHasMore(false);
      return;
    }

    try {
      setLoading(true);
      if (!append) setFiltering(true);
      const startTime = Date.now();

      const base = `${API_BASE}/api/photos?perPage=${perPage}&page=${nextPage}`;
      const url = searchQuery
        ? `${base}&query=${encodeURIComponent(searchQuery)}`
        : base;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Unable to fetch images');
      }
      const data = await response.json();
      const batch = (data.results || []).map(normalize);
      const uniqueBatch = uniqueById(batch);

      setPhotos((prev) => (append ? mergeUnique(prev, uniqueBatch) : uniqueBatch));
      setHasMore(uniqueBatch.length === perPage && nextPage < maxPages);
      setPage(nextPage);

      if (!append) {
        const elapsed = Date.now() - startTime;
        const remaining = 2000 - elapsed;
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
      setFiltering(false);
    }
  };

  useEffect(() => {
    setActiveQuery('');
    fetchPage(1, '', false);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null);
      }
    };

    if (selected) {
      document.body.classList.add('drawer-open');
      window.addEventListener('keydown', onKey);
    } else {
      document.body.classList.remove('drawer-open');
    }

    return () => {
      document.body.classList.remove('drawer-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const handleShowMore = async () => {
    if (loading || !hasMore) {
      return;
    }
    await fetchPage(page + 1, activeQuery, true);
  };

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmed = query.trim();
    setActiveQuery(trimmed);

    if (!trimmed) {
      if (API_BASE) {
        fetchPage(1, '', false);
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

    await fetchPage(1, trimmed, false);
  };

  const handleTagClick = async (tag: { label: string; query: string }) => {
    setError('');
    setActiveQuery(tag.query);

    if (!tag.query) {
      setQuery('');
      if (API_BASE) {
        await fetchPage(1, '', false);
      } else {
        setPhotos(mockPhotos);
      }
      return;
    }

    setQuery(tag.label);
    if (!API_BASE) {
      const filtered = mockPhotos.filter(
        (photo) =>
          photo.alt.toLowerCase().includes(tag.query.toLowerCase()) ||
          photo.photographer.toLowerCase().includes(tag.query.toLowerCase())
      );
      setPhotos(filtered.length ? filtered : mockPhotos);
      return;
    }

    await fetchPage(1, tag.query, false);
  };

  const handleView = (photo: Photo) => {
    setSelected(photo);
  };

  const handleClose = () => {
    setSelected(null);
  };

  const handleDownload = async () => {
    if (!selected) {
      return;
    }
    await downloadPhoto(selected);
  };


  const isBookmarked = (id: string) => bookmarks.includes(id);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const downloadPhoto = async (photo: Photo) => {
    if (!API_BASE) {
      window.open(photo.url, '_blank', 'noopener');
      return;
    }

    setDownloading(true);
    try {
      const response = await fetch(`${API_BASE}/api/photos/${photo.id}/download`);
      if (!response.ok) {
        throw new Error('Unable to download image');
      }
      const data = await response.json();
      const url = data.url || data.download || data.download_location || data.location;
      const baseUrl = url || photo.url;
      const formatParam = downloadFormat === 'jpeg' ? 'jpg' : downloadFormat;
      const downloadUrl = new URL(baseUrl);
      downloadUrl.searchParams.set('fm', formatParam);

      const safeName = (photo.alt || photo.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60);
      const filename = `${safeName || photo.id}.${formatParam}`;

      try {
        const fileResponse = await fetch(downloadUrl.toString());
        if (!fileResponse.ok) {
          throw new Error('Failed to download file');
        }
        const blob = await fileResponse.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(blobUrl);
      } catch (err) {
        console.error(err);
        window.open(downloadUrl.toString(), '_blank', 'noopener');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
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
          <button type="submit" disabled={loading || filtering}>Search</button>
        </form>

        <div className="tags">
          {tags.map((tag) => (
            <button
              key={tag.label}
              className={`tag ${activeQuery === tag.query ? 'active' : ''}`}
              type="button"
              onClick={() => handleTagClick(tag)}
              disabled={filtering || loading}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </header>

      <section className="masonry">
        {error && <p className="status error">{error}</p>}
        {filtering && skeletonHeights.map((h, i) => (
          <div className="skeleton-card" key={`sk-${i}`}>
            <div className="skeleton-img" style={{ height: h }} />
            <div className="skeleton-meta">
              <div className="skeleton-line" style={{ width: '68%' }} />
              <div className="skeleton-line" style={{ width: '42%' }} />
            </div>
          </div>
        ))}
        {!filtering && photos.map((photo) => (
          <article className="pin-card" key={photo.id} style={{ background: photo.tint }}>
            <div
              className="pin-media"
              role="button"
              tabIndex={0}
              aria-label={`View ${photo.alt}`}
              onClick={() => handleView(photo)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleView(photo);
                }
              }}
            >
              <img
                src={photo.url}
                srcSet={photo.rawUrl ? buildSrcSet(photo.rawUrl) : undefined}
                sizes="(max-width: 720px) 92vw, (max-width: 1100px) 46vw, (max-width: 1400px) 30vw, 22vw"
                alt={photo.alt}
                loading="lazy"
              />
              <button
                className={`save ${isBookmarked(photo.id) ? 'active' : ''}`}
                aria-label="Bookmark"
                onClick={(event) => {
                  event.stopPropagation();
                  toggleBookmark(photo.id);
                }}
                type="button"
              >
                <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                  <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
                </svg>
              </button>
            </div>
            <div className="pin-meta">
              <div>
                <p>{photo.alt}</p>
                <span>by {photo.photographer}</span>
              </div>
              <div className="pin-actions">
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => downloadPhoto(photo)}
                  aria-label="Download"
                >
                  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                    <path d="M12 3a1 1 0 0 1 1 1v9.59l2.3-2.3a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.42L11 13.6V4a1 1 0 0 1 1-1zm-7 14a1 1 0 0 1 1 1v2h12v-2a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
                  </svg>
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="load-more">
        {hasMore && (
          <button className="ghost" onClick={handleShowMore} disabled={loading}>
            {loading ? 'Loading...' : 'Show more'}
          </button>
        )}
      </div>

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

      <div className={`drawer ${selected ? 'open' : ''}`}>
        <div className="drawer-backdrop" onClick={handleClose} />
        <aside className="drawer-panel" role="dialog" aria-modal="true">
          {selected && (
            <>
              <div className="drawer-header">
                <div>
                  <p className="drawer-eyebrow">Image details</p>
                  <h3>{selected.alt}</h3>
                </div>
                <button className="close-btn" type="button" onClick={handleClose} aria-label="Close">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="drawer-body">
                <div className="drawer-media">
                  <img
                    src={
                      selected.rawUrl
                        ? buildSizedUrl(selected.rawUrl, 2200)
                        : selected.fullUrl || selected.url
                    }
                    alt={selected.alt}
                  />
                </div>
                <div className="drawer-info">
                  <p className="drawer-byline">by {selected.photographer}</p>
                  <div className="drawer-field">
                    <span>Download format</span>
                    <select
                      className="format-select"
                      value={downloadFormat}
                      onChange={(event) => setDownloadFormat(event.target.value)}
                    >
                      <option value="jpg">JPG</option>
                      <option value="jpeg">JPEG</option>
                      <option value="png">PNG</option>
                      <option value="webp">WEBP</option>
                    </select>
                  </div>
                  <div className="drawer-actions">
                    <button
                      className="action-btn action-primary"
                      type="button"
                      onClick={handleDownload}
                      disabled={downloading}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3a1 1 0 0 1 1 1v9.59l2.3-2.3a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.42L11 13.6V4a1 1 0 0 1 1-1zm-7 14a1 1 0 0 1 1 1v2h12v-2a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
                      </svg>
                      <span>{downloading ? 'Preparing' : 'Download'}</span>
                    </button>
                    <button
                      className="action-btn"
                      type="button"
                      onClick={() => toggleBookmark(selected.id)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
                      </svg>
                      <span>{isBookmarked(selected.id) ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>
                  </div>
                  <div className="drawer-meta">
                    <div>
                      <span>Photographer</span>
                      <strong>{selected.photographer}</strong>
                    </div>
                    <div>
                      <span>Aspect ratio</span>
                      <strong>{selected.aspect.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
