import * as React from 'react';

export interface ShareIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export default function ShareIcon(props: ShareIconProps) {
  const { size = 18, ...restProps } = props;

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...restProps}>
      <path
        d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
