import * as React from 'react';

export interface CopyIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export default function CopyIcon(props: CopyIconProps) {
  const { size = 18, ...restProps } = props;

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...restProps}>
      <path
        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
