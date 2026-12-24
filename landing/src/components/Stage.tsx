import { HTMLAttributes, forwardRef } from 'react';

type Props = {
	className?: string;
} & Pick<HTMLAttributes<HTMLDivElement>, 'onMouseEnter' | 'onMouseLeave' | 'onClick'>;

export const Stage = forwardRef<HTMLDivElement, Props>(({ className, onMouseEnter, onMouseLeave, onClick }, ref) => (
	<div
		id="stage"
		aria-hidden="true"
		className={className}
		onMouseEnter={onMouseEnter}
		onMouseLeave={onMouseLeave}
		onClick={onClick}
		ref={ref}
	/>
));

Stage.displayName = 'Stage';
