import type { ComponentType } from 'react';
import AU from 'country-flag-icons/react/3x2/AU';
import CN from 'country-flag-icons/react/3x2/CN';
import HK from 'country-flag-icons/react/3x2/HK';
import ID from 'country-flag-icons/react/3x2/ID';
import IN from 'country-flag-icons/react/3x2/IN';
import JP from 'country-flag-icons/react/3x2/JP';
import KR from 'country-flag-icons/react/3x2/KR';
import MY from 'country-flag-icons/react/3x2/MY';
import NZ from 'country-flag-icons/react/3x2/NZ';
import PH from 'country-flag-icons/react/3x2/PH';
import SG from 'country-flag-icons/react/3x2/SG';
import TH from 'country-flag-icons/react/3x2/TH';
import TW from 'country-flag-icons/react/3x2/TW';
import VN from 'country-flag-icons/react/3x2/VN';

/**
 * SVG country flag.
 *
 * Switched away from Unicode flag emoji because Microsoft's Segoe UI
 * Emoji deliberately doesn't render flag codepoints (Windows shows
 * them as letter-pair fallback). Bundled SVGs guarantee correct
 * rendering on every platform without depending on system fonts.
 *
 * Vite tree-shakes country-flag-icons per import, so only the 14
 * countries we use ship in the bundle.
 */
// The library exports its own `FlagComponent` type that doesn't quite
// match React.SVGProps. Using ComponentType<any> here is the pragmatic
// escape hatch — the call site only passes width/height/style/title
// which are all valid on <svg>.
const FLAGS: Record<string, ComponentType<any>> = {
  AU, CN, HK, ID, IN, JP, KR, MY, NZ, PH, SG, TH, TW, VN,
};

interface FlagProps {
  country: string;
  width?: number;
  height?: number;
  title?: string;
}

export function Flag({ country, width = 16, height = 11, title }: FlagProps) {
  const Component = FLAGS[country.toUpperCase()];
  if (!Component) {
    // Unknown country code — render a small neutral placeholder so
    // layout isn't disrupted.
    return (
      <span
        aria-hidden
        style={{
          display: 'inline-block',
          width,
          height,
          background: '#2d343c',
          borderRadius: 1,
        }}
      />
    );
  }
  return (
    <Component
      width={width}
      height={height}
      style={{ display: 'inline-block', borderRadius: 1, flexShrink: 0 }}
      title={title}
    />
  );
}
