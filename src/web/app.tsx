import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Toaster } from "@/components/ui/sonner";

import HomePage from "./pages/index";
import ArchivePage from "./pages/archive";
import PostPage from "./pages/post";
import PoemsPage from "./pages/poems";
import AboutPage from "./pages/about";
import ContactPage from "./pages/contact";
import AdminPage from "./pages/admin";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/essays">
          {() => <ArchivePage category="essay" />}
        </Route>
        <Route path="/stories">
          {() => <ArchivePage category="story" />}
        </Route>
        <Route path="/poems" component={PoemsPage} />
        <Route path="/post/:slug">
          {(params) => <PostPage slug={params.slug} />}
        </Route>
        <Route path="/about" component={AboutPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/admin" component={AdminPage} />
      </Switch>
      <Toaster />
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
