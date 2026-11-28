import { useEffect, useState } from 'react';
import { api } from './api.js';

// Meta-informații despre sezon (prețuri Promenadă, faza curentă), cache-uite la nivel de modul.
let cache = null;
let pending = null;

export function useMeta() {
  const [meta, setMeta] = useState(cache);
  useEffect(() => {
    if (cache) return;
    pending ||= api('/meta').then((m) => (cache = m));
    pending.then(setMeta).catch(() => {
      pending = null;
    });
  }, []);
  return meta;
}
