import { Palette } from '../constants/palette';

type Props = {
    palette: Palette;
    className?: string;
};

export function Wordmark({ palette, className }: Props) {
    return (
        <span className={className} role="img" aria-label="Splinter3D">
            <span style={{ color: palette.ORANGE }}>S</span>
            <span style={{ color: palette.ORANGE }}>p</span>
            <span style={{ color: palette.ORANGE }}>l</span>
            <span style={{ color: palette.ORANGE }}>i</span>
            <span style={{ color: palette.LIGHT_GRAY }}>n</span>
            <span style={{ color: palette.ORANGE }}>t</span>
            <span style={{ color: palette.LIGHT_GRAY }}>e</span>
            <span style={{ color: palette.LIGHT_GRAY }}>r</span>
            <span style={{ color: palette.ORANGE }}>3</span>
            <span style={{ color: palette.ORANGE }}>D</span>
        </span>
    );
}
