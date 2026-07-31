declare module 'next' {
  export type Metadata = any;
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type NextRequest = any;
  export type ImageResponse = any;
  export const NextResponse: any;
}

declare module 'next/server' {
  export type NextRequest = any;
  export type ImageResponse = any;
  export const NextResponse: any;
}

declare module 'next/server.js' {
  export * from 'next/server';
}

declare module 'next/dist/lib/metadata/types/metadata-interface.js' {
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export {};
}

declare module 'next/dist/lib/metadata/types/metadata-interface' {
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export {};
}

declare module 'next/types.js' {
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type NextRequest = any;
  export type ImageResponse = any;
  export const NextResponse: any;
}

declare module 'next/link' {
  import * as React from 'react';
  export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    legacyBehavior?: boolean;
    prefetch?: boolean;
    locale?: string | false;
    target?: string;
  }
  const Link: React.ComponentType<LinkProps>;
  export default Link;
}
