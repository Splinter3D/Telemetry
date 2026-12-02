import { HTMLAttributes, forwardRef } from 'react';
import { Palette } from '../constants/palette';
import { Wordmark } from './Wordmark';

type Props = {
    palette: Palette;
    ariaLabel?: string;
    className?: string;
} & Pick<HTMLAttributes<HTMLDivElement>, 'onMouseEnter' | 'onMouseLeave' | 'onClick'>;

export const Brand = forwardRef<HTMLDivElement, Props>(({ palette, ariaLabel = 'Splinter3D', className, onMouseEnter, onMouseLeave, onClick }, ref) => (
    <div id="brand" className={className} aria-label={ariaLabel} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} onClick={onClick} ref={ref}>
        <div className="brand-inner">
            <Wordmark palette={palette} className="brand-text" />
        </div>
    </div>
));

Brand.displayName = 'Brand';
