import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TRICKS — Classroom & Home Learning Games',
    short_name: 'TRICKS',
    description:
      'Play-based learning games by TRICKS—featuring Speak Up Step Up and Whaaat!?—turning passive study into active speaking and confident expression.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5EF',
    theme_color: '#142340',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png'
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png'
      }
    ]
  };
}
