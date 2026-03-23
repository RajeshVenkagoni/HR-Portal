export const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'
export const initials = (first, last) => `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()
