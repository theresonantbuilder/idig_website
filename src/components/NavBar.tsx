import { ENGINE_ORIGIN, SPOTIFY_SHOW } from '../lib/site';

// The blog's own header and menu. It links to the engine from the byline and the last menu item.
const MENU = [
  { label: 'Essays',                    href: '/' },
  { label: 'Listen on Spotify',         href: SPOTIFY_SHOW },
  { label: 'Article RSS',               href: '/feed.xml' },
  { label: 'Podcast RSS',               href: '/podcast.xml' },
  { label: 'iDIG, the discovery engine', href: `${ENGINE_ORIGIN}/` },
];

const CSS = `
.site-nav{border-bottom:1px solid #e2e8f0;background:#fff;font:18px/1.6 ui-sans-serif,system-ui,sans-serif;color:#16202e}
.site-nav *{box-sizing:border-box}
.site-nav-inner{max-width:1224px;margin:0 auto;height:80px;padding:0 24px;display:flex;align-items:center;justify-content:space-between;position:relative}
.site-nav .logo{font-weight:700;font-size:1.5rem;letter-spacing:-.025em;color:#1e293b;text-decoration:none;white-space:nowrap}
.site-nav .logo span{color:#d97706}
.site-nav .logo .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#f59e0b;box-shadow:0 0 8px #f59e0b;margin-right:10px;vertical-align:middle;position:relative;top:-2px}
@media(min-width:900px){.site-nav .logo{font-size:1.75rem}}
@media(max-width:520px){.site-nav .logo{font-size:1.1rem}.site-nav .logo .dot{margin-right:7px}}
.site-nav .nav-left{display:flex;align-items:baseline;gap:10px}
.site-nav .byline{font-size:.875rem;color:#5b6676;text-decoration:none;white-space:nowrap}
.site-nav .byline span{color:#1d4ed8;font-weight:600}
.site-nav .byline:hover span{text-decoration:underline}
@media(max-width:520px){.site-nav .nav-left{flex-direction:column;align-items:flex-start;gap:0}.site-nav .byline{font-size:.75rem;margin-left:15px}}
.site-nav .hdr-tagline{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;white-space:nowrap;text-align:center;font-size:1rem;font-weight:600;letter-spacing:.01em;color:#5b6676}
@media(max-width:1099px){.site-nav .hdr-tagline{display:none}}
.site-nav details.menu{position:relative}
.site-nav details.menu summary{list-style:none;cursor:pointer;width:40px;height:40px;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;border-radius:8px}
.site-nav details.menu summary::-webkit-details-marker{display:none}
.site-nav details.menu summary:hover{background:#f1f5f9}
.site-nav details.menu summary span{display:block;width:20px;height:2px;background:#334155}
.site-nav details.menu nav{position:absolute;right:0;top:100%;margin-top:8px;width:224px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;box-shadow:0 20px 25px -5px rgba(0,0,0,.1);z-index:50}
.site-nav details.menu nav a{display:block;padding:14px 20px;font-size:14px;font-weight:500;color:#334155;text-decoration:none}
.site-nav details.menu nav a:hover{background:#f8fafc}
`;

export default function NavBar() {
  return (
    <header className="site-nav">
      <style>{CSS}</style>
      <div className="site-nav-inner">
        <div className="nav-left">
          <a className="logo" href="/" aria-label="The Resonant Builders, home"><i className="dot" />The <span>Resonant</span> Builders</a>
          <a className="byline" href={`${ENGINE_ORIGIN}/`}>by <span>i-DIG.io</span></a>
        </div>
        <p className="hdr-tagline">Essays on Observer Resonance</p>
        <details className="menu">
          <summary aria-label="Menu"><span /><span /><span /></summary>
          <nav>
            {MENU.map(item => <a key={item.label} href={item.href}>{item.label}</a>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
