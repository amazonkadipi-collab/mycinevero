'use client';

import { useEffect, useRef } from 'react';

const AD_KEY = '1c9647571ea15716528e3adf689f165a';
const AD_SCRIPT_SRC = 'https://bancadeltempoidea.org/22/1c9647571ea15716528e3adf689f165a';

export default function AdsterraBanner300x250() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || slot.dataset.loaded === 'true') return;

    // Adsterra's 300x250 iframe unit requires atOptions before its loader.
    (window as any).atOptions = {
      key: AD_KEY,
      format: 'iframe',
      height: 250,
      width: 300,
      params: {},
    };

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = AD_SCRIPT_SRC;
    slot.appendChild(script);
    slot.dataset.loaded = 'true';

    return () => {
      script.remove();
      slot.replaceChildren();
      slot.dataset.loaded = 'false';
    };
  }, []);

  return (
    <section aria-label="Sponsored content" className="my-6 flex w-full justify-center px-4 sm:my-8">
      <div
        ref={slotRef}
        className="min-h-[250px] w-full max-w-[300px] overflow-hidden"
        style={{ minWidth: 0 }}
      />
    </section>
  );
}
