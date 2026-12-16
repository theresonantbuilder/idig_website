import { useEffect } from 'react';
import { Switch, Route, useLocation } from 'wouter';
import TheResonantBuilders from "./pages/TheResonantBuilders";
import Post from "./pages/Post";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        {/* The blog is the whole site: the index at /, a post at /<slug>. The old /theresonantbuilders/... addresses are redirected in vercel.json. */}
        <Route path="/" component={TheResonantBuilders} />
        <Route path="/:slug" component={Post} />
      </Switch>
    </>
  );
}

export default App;
