'use client';

import dynamic from 'next/dynamic';

const FleetMap = dynamic(() => import('./FleetMap'), {
  ssr: false,
  loading: () => <p className="text-blue-200">Loading map...</p>,
});

export default FleetMap;
