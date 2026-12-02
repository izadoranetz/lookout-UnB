import React from 'react';
import { cores } from '../theme';
export default function FocoWeb(){return React.createElement('style',null,`
  [role="button"]:focus-visible, [role="link"]:focus-visible, [role="tab"]:focus-visible,
  button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible {
    outline: 2px solid ${cores.localizacao} !important; outline-offset: 2px;
  }
  @media (prefers-reduced-motion: no-preference) {
    [role="button"], button, [role="tab"] { transition: filter 120ms ease, box-shadow 120ms ease; }
  }
  @media (hover:hover) and (pointer:fine) {
    [role="button"]:not([aria-disabled="true"]):hover, button:not(:disabled):hover,
    [role="tab"]:not([aria-disabled="true"]):hover, [role="link"]:hover { filter: brightness(.96); }
  }
`);}
