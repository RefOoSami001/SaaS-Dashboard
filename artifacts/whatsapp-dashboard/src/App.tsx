import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/Dashboard";
import Sessions from "@/pages/sessions/Sessions";
import Send from "@/pages/messages/Send";
import BulkSend from "@/pages/messages/BulkSend";
import AiAgents from "@/pages/agents/AiAgents";
import ConfigureAgent from "@/pages/agents/ConfigureAgent";
import Contacts from "@/pages/contacts/Contacts";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes enclosed in AppLayout within the components themselves */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/sessions" component={Sessions} />
      <Route path="/send" component={Send} />
      <Route path="/bulk" component={BulkSend} />
      <Route path="/ai-agents" component={AiAgents} />
      <Route path="/ai-agents/:sessionId" component={ConfigureAgent} />
      <Route path="/contacts" component={Contacts} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster position="top-right" theme="system" richColors closeButton />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
