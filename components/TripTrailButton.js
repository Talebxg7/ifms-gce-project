'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Map, ChevronUp } from 'lucide-react';

const TripTrailMap = dynamic(() => import('./TripTrailMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs text-blue-200">
      Loading trip route map...
    </div>
  ),
});

export default function TripTrailButton({
  tripId,
  hasTrail = false,
  origin,
  destination,
  onToggle,
}) {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [routePoints, setRoutePoints] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  async function handleToggle() {
    const nextOpen = !isMapOpen;
    setIsMapOpen(nextOpen);
    onToggle?.(nextOpen);

    if (nextOpen && hasTrail && routePoints === null && !isLoading) {
      setIsLoading(true);
      setLoadError('');
      try {
        const response = await fetch(`/api/trips/${tripId}/trail`);
        if (!response.ok) {
          throw new Error('Failed to load trip route.');
        }
        const payload = await response.json();
        setRoutePoints(Array.isArray(payload.routePoints) ? payload.routePoints : []);
      } catch (error) {
        setLoadError('Could not load GPS trail. Please try again.');
        setRoutePoints([]);
      } finally {
        setIsLoading(false);
      }
    }
  }

  const loadedPoints = routePoints || [];

  return (
    <div className="print:hidden mt-4 border-t border-white/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggle}
          className="inline-flex items-center gap-2 rounded-lg border border-purple-400/40 bg-purple-500/20 px-3.5 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/30 hover:text-white"
        >
          {isMapOpen ? <ChevronUp size={15} /> : <Map size={15} />}
          {isMapOpen ? 'Hide Trip Trail' : 'Show Trip Trail'}
          {loadedPoints.length > 0 && (
            <span className="rounded-full bg-purple-500/30 px-2 py-0.5 text-[10px] text-purple-100">
              {loadedPoints.length} pts
            </span>
          )}
        </button>

        {isMapOpen && loadedPoints.length > 0 && (
          <div className="flex items-center gap-3 text-[11px] text-blue-200">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" />
              Start
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
              End
            </span>
          </div>
        )}
      </div>

      {isMapOpen && (
        <div className="mt-3">
          {isLoading ? (
            <div className="flex h-[320px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs text-blue-200">
              Fetching saved GPS route...
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-xs text-red-200">
              {loadError}
            </div>
          ) : loadedPoints.length > 0 ? (
            <TripTrailMap
              routePoints={loadedPoints}
              origin={origin}
              destination={destination}
            />
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-blue-200">
              No GPS trail was saved for this trip (it was completed before route
              recording was enabled). Complete any new active trip to view its
              route replay here.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
