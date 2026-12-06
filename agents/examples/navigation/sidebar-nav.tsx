import {
  Button,
  Heading,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  Stack,
  Text,
} from "@gunkin/uiify";

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={d} />
    </svg>
  );
}

const dot = "M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0";

const groups = [
  {
    id: "nav-workspace",
    title: "Workspace",
    links: [
      { label: "Overview", href: "/" },
      { label: "Projects", href: "/projects", count: "12" },
      { label: "Reports", href: "/reports" },
    ],
  },
];

export default function SidebarNav() {
  return (
    <SidebarProvider>
      <Sidebar id="app-sidebar" collapsible="icon" aria-label="Workspace">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/" size="lg">
                <Icon d="M4 4h16v16H4z" />
                <span>Acme</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((group) => (
            <SidebarGroup key={group.id}>
              <SidebarGroupLabel as="h2" id={group.id}>
                {group.title}
              </SidebarGroupLabel>
              <SidebarMenu aria-labelledby={group.id}>
                {group.links.map((link) => (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton href={link.href} active={link.href === "/projects"}>
                      <Icon d={dot} />
                      <span>{link.label}</span>
                      {link.count ? <SidebarMenuBadge>{link.count}</SidebarMenuBadge> : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/account">
                <Icon d={dot} />
                <span>Ada Lovelace</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail target="app-sidebar" />
      </Sidebar>
      <SidebarInset>
        <Stack gap="md" padding="md">
          <Stack direction="inline" align="center" gap="sm">
            <SidebarTrigger target="app-sidebar">
              <Icon d="M3 4h18v16H3zM9 4v16" />
            </SidebarTrigger>
            <Heading level={1}>Projects</Heading>
          </Stack>
          <Text tone="muted">12 projects · 2 need attention</Text>
          <Button href="/projects/new" size="sm">
            New project
          </Button>
        </Stack>
      </SidebarInset>
    </SidebarProvider>
  );
}
