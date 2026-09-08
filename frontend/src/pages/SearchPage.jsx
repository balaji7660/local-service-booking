import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, Star, X, Check, ArrowUpDown, Filter, Sparkles, Heart } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { providerApi, categoryApi } from '../services/api';
import { getSearchSuggestions, getFavorites, toggleFavorite } from '../utils/uiInteractions';

export const SearchPage = () => {
  const { currentCity } = useLocation();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('category') ? Number(searchParams.get('category')) : null);
  const [maxDistance, setMaxDistance] = useState(25);
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState('distance');
  const [availableToday, setAvailableToday] = useState(false);

  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [favList, setFavList] = useState(() => getFavorites());

  const activeFilterCount = (selectedCategoryId ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxDistance < 25 ? 1 : 0) +
    (availableToday ? 1 : 0) +
    (maxPrice < 3000 ? 1 : 0);

  // Synchronize with URL search params
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== query) setQuery(q);
    const cat = searchParams.get('category');
    if (cat !== null) setSelectedCategoryId(Number(cat));
  }, [searchParams]);

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const res = await providerApi.search({
        query: query.trim() || undefined,
        categoryId: selectedCategoryId || undefined,
        city: currentCity.name,
        latitude: currentCity.lat,
        longitude: currentCity.lon,
        maxDistanceKm: maxDistance,
        minRating: minRating > 0 ? minRating : undefined,
        sortBy: sortBy,
        availableToday: availableToday || undefined
      });
      let list = res.data || [];
      if (maxPrice < 3000) {
        list = list.filter(p => {
          const pMin = p.services?.length ? Math.min(...p.services.map(s => s.price)) : 299;
          return pMin <= maxPrice;
        });
      }
      setProviders(list);
    } catch (err) {
      console.error('Failed to search providers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [currentCity, query, selectedCategoryId, maxDistance, minRating, maxPrice, sortBy, availableToday]);

  const clearFilters = () => {
    setSelectedCategoryId(null);
    setMaxDistance(25);
    setMinRating(0);
    setMaxPrice(3000);
    setSortBy('distance');
    setAvailableToday(false);
    setQuery('');
  };

  const naturalLanguagePills = [
    { label: '❄️ AC not cooling', q: 'AC not cooling' },
    { label: '🚰 Tap leaking', q: 'Tap leaking' },
    { label: '⚡ Fan wobbly', q: 'Fan wobbly' },
    { label: '💧 Water purifier', q: 'Water purifier' },
    { label: '🧹 Bathroom clean', q: 'Bathroom clean' }
  ];

  return (
    <div style={{ padding: '16px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Search Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ position: 'relative', marginBottom: '10px' }}>
          <input
            id="search-input"
            type="text"
            className="form-control"
            placeholder="Search electrician, plumber, cleaner, AC repair..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              paddingLeft: '44px',
              paddingRight: query ? '44px' : '16px',
              borderRadius: 'var(--radius-md)',
              height: '48px',
              boxShadow: 'var(--shadow-soft-sm)'
            }}
          />
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '15px' }} />
          {query && (
            <button
              id="clear-search-btn"
              onClick={() => setQuery('')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '12px',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
              aria-label="Clear query"
            >
              <X size={14} />
            </button>
          )}

          {/* Dynamic JavaScript Search Suggestions Dropdown */}
          {query.trim().length > 1 && (
            <div className="search-suggestions-dropdown" style={{ textAlign: 'left' }}>
              {getSearchSuggestions(query).map((sugg, idx) => (
                <div
                  key={idx}
                  className="search-suggestion-item"
                  onClick={() => {
                    setQuery(sugg.query);
                  }}
                >
                  <span>{sugg.label}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#94a3b8' }}>in {sugg.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Natural Language Query Pills */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
          {naturalLanguagePills.map((pill, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setQuery(pill.q)}
              style={{
                background: query.toLowerCase() === pill.q.toLowerCase() ? 'var(--primary-light)' : 'var(--bg-card)',
                border: query.toLowerCase() === pill.q.toLowerCase() ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                color: query.toLowerCase() === pill.q.toLowerCase() ? 'var(--primary)' : 'var(--text-main)',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: '12px',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
              }}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Quick Filter Horizontal Scroll Bar */}
        <div className="horizontal-scroll" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: '4px' }}>
          <button
            id="open-filter-sheet-btn"
            onClick={() => setIsFilterSheetOpen(true)}
            className="btn btn-secondary"
            style={{
              minHeight: '38px',
              padding: '6px 14px',
              fontSize: '13px',
              borderRadius: 'var(--radius-full)',
              background: activeFilterCount > 0 ? 'var(--primary-light)' : 'var(--bg-card)',
              borderColor: activeFilterCount > 0 ? 'var(--primary)' : 'var(--border-subtle)',
              color: activeFilterCount > 0 ? 'var(--primary)' : 'var(--text-main)',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span style={{
                background: 'var(--primary)',
                color: '#ffffff',
                borderRadius: '999px',
                padding: '1px 7px',
                fontSize: '11px',
                fontWeight: 800
              }}>
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            id="sort-toggle-btn"
            onClick={() => setSortBy(sortBy === 'distance' ? 'rating' : sortBy === 'rating' ? 'price' : 'distance')}
            className="btn btn-secondary"
            style={{ minHeight: '38px', padding: '6px 14px', fontSize: '13px', borderRadius: 'var(--radius-full)', fontWeight: 700 }}
          >
            <ArrowUpDown size={15} />
            <span>Sort: {sortBy.toUpperCase()}</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              id={`category-filter-${cat.id}`}
              onClick={() => setSelectedCategoryId(selectedCategoryId === cat.id ? null : cat.id)}
              className="btn btn-secondary"
              style={{
                minHeight: '38px',
                padding: '6px 14px',
                fontSize: '13px',
                borderRadius: 'var(--radius-full)',
                background: selectedCategoryId === cat.id ? 'var(--primary-light)' : 'var(--bg-card)',
                borderColor: selectedCategoryId === cat.id ? 'var(--primary)' : 'var(--border-subtle)',
                color: selectedCategoryId === cat.id ? 'var(--primary)' : 'var(--text-main)',
                fontWeight: 700
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Reset Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)' }}>
          {providers.length} {providers.length === 1 ? 'Provider' : 'Providers'} in {currentCity.name}
        </div>
        {(selectedCategoryId || minRating > 0 || availableToday || maxDistance < 25 || maxPrice < 3000 || query) && (
          <button
            id="reset-filters-header-btn"
            onClick={clearFilters}
            style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            Reset All Filters
          </button>
        )}
      </div>

      {/* Provider List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div style={{
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          padding: '40px 20px',
          textAlign: 'center',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-soft-sm)'
        }}>
          <div style={{ fontSize: '42px', marginBottom: '12px' }}>🔍</div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
            No matching service professionals found
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Try expanding your distance limit, clearing query pills, or resetting active filters.
          </p>
          <button onClick={clearFilters} className="btn btn-primary">
            Clear All Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {providers.map((p) => {
            const minPrice = p.services?.length ? Math.min(...p.services.map((s) => s.price)) : 299;
            const primaryService = p.services?.[0]?.name || 'Home Maintenance';
            const catColor = p.categoryName?.includes('Electric') ? '#f59e0b' : p.categoryName?.includes('Plumb') ? '#3b82f6' : p.categoryName?.includes('Clean') ? '#8b5cf6' : '#06b6d4';
            return (
              <div
                key={p.id}
                id={`provider-card-${p.id}`}
                className="card"
                onClick={() => navigate(`/providers/${p.id}`)}
                style={{
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-subtle)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-soft-sm)',
                  transition: 'all 0.2s ease',
                  background: 'var(--bg-card)'
                }}
              >
                <div>
                  {/* Top Bar with Avatar + Distance & Rating */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: `${catColor}15`,
                        color: catColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '20px',
                        border: `1px solid ${catColor}30`
                      }}>
                        {p.businessName.charAt(0)}
                      </div>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#10b981', background: '#ecfdf5', padding: '2px 8px', borderRadius: '999px', display: 'inline-block', marginBottom: '3px' }}>
                          ✓ VERIFIED PRO
                        </span>
                        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                          {p.businessName}
                        </h3>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        background: '#fef3c7',
                        color: '#92400e',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Star size={13} fill="#f59e0b" color="#f59e0b" />
                        <span>{p.rating?.toFixed(1) || '4.9'}</span>
                        <span style={{ color: '#b45309', fontWeight: 500 }}>({p.reviewCount || 95})</span>
                      </div>

                      {/* Favorite Heart Button */}
                      <button
                        className={`heart-btn ${favList.includes(p.id) ? 'liked' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          const isNow = toggleFavorite(p.id);
                          setFavList([...getFavorites()]);
                          if (isNow) toast.success(`Saved ${p.businessName} to favorites! ❤️`);
                          else toast.info(`Removed from favorites`);
                        }}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '50%',
                          width: '30px',
                          height: '30px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                        aria-label="Toggle favorite"
                      >
                        <Heart size={15} fill={favList.includes(p.id) ? '#ef4444' : 'none'} color={favList.includes(p.id) ? '#ef4444' : '#94a3b8'} />
                      </button>
                    </div>
                  </div>

                  {/* Location & Experience tags */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 600 }}>
                      <MapPin size={12} color="#4f46e5" /> {p.distanceKm || '2.4'} km away · {p.city}
                    </span>
                    <span style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 600 }}>
                      {p.experienceYears || 5}+ yrs exp
                    </span>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.description || `Specialist in ${primaryService} and complete domestic installations.`}
                  </p>
                </div>

                {/* Bottom Card Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '14px', marginTop: '4px' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>Starting from</div>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a' }}>₹{minPrice}</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/providers/${p.id}`);
                    }}
                    className="btn btn-primary"
                    style={{ minHeight: '38px', padding: '8px 18px', fontSize: '13px' }}
                  >
                    Book Professional
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Bottom Sheet Drawer Modal */}
      {isFilterSheetOpen && (
        <div id="filter-sheet-backdrop" className="bottom-sheet-backdrop" onClick={() => setIsFilterSheetOpen(false)}>
          <div id="filter-sheet-content" className="bottom-sheet-content" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 900, color: 'var(--text-main)' }}>
                Filter Professionals
              </h3>
              <button
                id="close-filter-sheet-btn"
                onClick={() => setIsFilterSheetOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 'var(--radius-full)', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>

            {/* Distance Filter with <5km Quick Pill */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0, fontWeight: 800 }}>Distance Radius</label>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--primary)' }}>Within {maxDistance} km</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                {[5, 10, 25, 50].map((km) => (
                  <button
                    key={km}
                    id={`filter-dist-${km}`}
                    type="button"
                    onClick={() => setMaxDistance(km)}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 'var(--radius-sm)',
                      border: maxDistance === km ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                      background: maxDistance === km ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: maxDistance === km ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: 800, fontSize: '12px', cursor: 'pointer'
                    }}
                  >
                    {km === 5 ? '⚡ < 5km' : `< ${km}km`}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            {/* Minimum Rating (with 4.5+) */}
            <div style={{ marginBottom: '20px' }}>
              <label className="form-label" style={{ fontWeight: 800 }}>Rating Threshold</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[0, 3.0, 4.0, 4.5].map((rate) => (
                  <button
                    key={rate}
                    id={`filter-rating-${rate === 0 ? 'all' : String(rate).replace('.', '')}`}
                    type="button"
                    onClick={() => setMinRating(rate)}
                    style={{
                      flex: 1,
                      padding: '10px 8px',
                      borderRadius: 'var(--radius-md)',
                      border: minRating === rate ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                      background: minRating === rate ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: minRating === rate ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px'
                    }}
                  >
                    {rate === 0 ? 'All' : <>{rate}+ <Star size={13} fill="#d97706" color="#d97706" /></>}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Price Budget */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0, fontWeight: 800 }}>Max Price Budget</label>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--primary)' }}>
                  {maxPrice >= 3000 ? 'Any Budget' : `Up to ₹${maxPrice}`}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                {[499, 999, 1999, 3000].map((price) => (
                  <button
                    key={price}
                    id={`filter-price-${price}`}
                    type="button"
                    onClick={() => setMaxPrice(price)}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 'var(--radius-sm)',
                      border: maxPrice === price ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                      background: maxPrice === price ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: maxPrice === price ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: 800, fontSize: '12px', cursor: 'pointer'
                    }}
                  >
                    {price === 3000 ? 'Any' : `≤ ₹${price}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability Toggle */}
            <div style={{ marginBottom: '24px', background: 'rgba(30, 41, 59, 0.5)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 700 }}>
                <input
                  id="filter-available-today"
                  type="checkbox"
                  checked={availableToday}
                  onChange={(e) => setAvailableToday(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
                <div>
                  <div>Available Today</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>Only show pros ready for immediate or same-day service</div>
                </div>
              </label>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                id="reset-filters-btn"
                onClick={clearFilters}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Reset
              </button>
              <button
                id="apply-filters-btn"
                onClick={() => setIsFilterSheetOpen(false)}
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
