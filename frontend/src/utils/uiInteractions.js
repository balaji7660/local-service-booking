// Reusable JavaScript UI & Micro-Interaction Helpers

/**
 * Smoothly animates a numeric value from start to end (e.g. ₹0 to ₹24,500)
 */
export const animateValue = (start, end, duration, onUpdate) => {
  if (start === end) {
    onUpdate(end);
    return;
  }
  const startTime = performance.now();
  const step = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    // Ease-out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (end - start) * easeProgress);
    onUpdate(current);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      onUpdate(end);
    }
  };
  requestAnimationFrame(step);
};

/**
 * Format currency with commas
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};

/**
 * Favorites persistence with localStorage
 */
const FAVORITES_KEY = 'localpro_favorite_providers';

export const getFavorites = () => {
  try {
    const data = localStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const isFavorite = (providerId) => {
  const list = getFavorites();
  return list.includes(Number(providerId));
};

export const toggleFavorite = (providerId) => {
  const id = Number(providerId);
  const list = getFavorites();
  let updated;
  let isNowFavorite;

  if (list.includes(id)) {
    updated = list.filter((item) => item !== id);
    isNowFavorite = false;
  } else {
    updated = [...list, id];
    isNowFavorite = true;
  }

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return isNowFavorite;
};

/**
 * Search suggestion generator
 */
const COMMON_SUGGESTIONS = [
  { label: '⚡ Electrician', query: 'Electrician', category: 'Electrical' },
  { label: '💡 Fan & Light Installation', query: 'Fan installation', category: 'Electrical' },
  { label: '🔌 Switchboard & MCB Repair', query: 'Switchboard repair', category: 'Electrical' },
  { label: '🚰 Tap & Pipe Leakage Fix', query: 'Tap leakage', category: 'Plumbing' },
  { label: '🚿 Bathroom Fitting & Grouting', query: 'Bathroom fitting', category: 'Plumbing' },
  { label: '❄️ AC Deep Jet Cleansing', query: 'AC service', category: 'AC Repair' },
  { label: '💨 AC Gas Charging & Cooling Issue', query: 'AC cooling issue', category: 'AC Repair' },
  { label: '🧹 Full Home Deep Cleaning', query: 'Deep cleaning', category: 'Cleaning' },
  { label: '🛋️ Sofa & Carpet Shampooing', query: 'Sofa cleaning', category: 'Cleaning' },
  { label: '🚪 Door Lock & Handle Repair', query: 'Door lock', category: 'Carpentry' },
  { label: '🎨 Interior Wall Painting', query: 'Painting', category: 'Painting' },
  { label: '📺 TV & Microwave Repair', query: 'Appliance repair', category: 'Appliance' },
  { label: '🚗 Emergency Vehicle Repair', query: 'Vehicle repair', category: 'Vehicle' }
];

export const getSearchSuggestions = (query = '') => {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();
  return COMMON_SUGGESTIONS.filter(
    (item) => item.query.toLowerCase().includes(q) || item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
  ).slice(0, 5);
};

/**
 * Clipboard copy with callback
 */
export const copyToClipboard = async (text, onSuccess) => {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      if (onSuccess) onSuccess(text);
      return true;
    }
  } catch (err) {
    console.error('Clipboard copy failed:', err);
  }
  return false;
};
