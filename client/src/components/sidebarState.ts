export function getInitialSidebarOpen() {
  return false;
}

export function getSidebarResponsiveClasses(sidebarOpen: boolean) {
  return [
    "fixed inset-y-0 right-0 z-50 w-64 bg-card border-l border-border transition-transform duration-300 md:relative md:translate-x-0",
    sidebarOpen ? "translate-x-0" : "translate-x-full",
  ].join(" ");
}
