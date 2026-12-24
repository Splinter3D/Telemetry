import { HTMLAttributes, forwardRef } from 'react';
import { Palette } from '../constants/palette';
import { Wordmark } from './Wordmark';

type Props = {
    palette: Palette;
    className?: string;
} & Pick<HTMLAttributes<HTMLDivElement>, 'onMouseEnter' | 'onMouseLeave' | 'onClick'>;

/** The animated logo: decorative, the intro and the navigation have it as text. */
export const Brand = forwardRef<HTMLDivElement, Props>(({ palette, className, onMouseEnter, onMouseLeave, onClick }, ref) => (
    <div id="brand" className={className} aria-hidden="true" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} onClick={onClick} ref={ref}>
        <div className="brand-inner">
            <Wordmark palette={palette} className="brand-text" />
        </div>
    </div>
));

Brand.displayName = 'Brand';
