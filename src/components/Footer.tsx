import { ENGINE_ORIGIN } from '../lib/site';

// The blog's own footer.
export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid #e2e8f0',
        padding: '20px 24px',
        textAlign: 'center',
        color: '#5b6676',
        background: '#fff',
        font: '.9rem/1.6 ui-sans-serif,system-ui,sans-serif',
      }}
    >
      The Resonant Builders · J. Paul Duplantis · <a href={`${ENGINE_ORIGIN}/`} style={{ color: '#1d4ed8', textDecoration: 'none' }}>Built by the maker of iDIG</a>
    </footer>
  );
}
