import { createFileRoute } from "@tanstack/react-router";
import { CycleConsole } from "@/components/cycle-console";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <CycleConsole />;
}
