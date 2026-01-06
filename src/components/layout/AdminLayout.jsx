// --- Main Admin Panel Layout (Final Version with All Navigation) ---
// This component provides the consistent sidebar, header, and content shell
// for all authenticated admin pages.

import { Outlet, NavLink as RouterNavLink } from 'react-router-dom';
import { AppShell, Burger, Group, NavLink, Title, Button, Center, Loader, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Toaster } from 'react-hot-toast';
import { 
    IconGauge, IconUsers, IconLogout, IconPackage, 
    IconCategory, IconClipboardList, IconArticle, IconMessageQuestion,
    IconAffiliate, IconShare // <-- 1. Import the new icon
} from '@tabler/icons-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { admin, logout } = useAdminAuth();

  // This professional guard clause prevents the component from rendering
  // until the 'admin' object is fully loaded, preventing crashes.
  if (!admin) {
    return (
      <Center style={{ height: '100vh' }}>
        <Loader />
      </Center>
    );
  }

  // The code below will only run if 'admin' is guaranteed to exist.
  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Title order={4}>HMS Admin</Title>
          </Group>
          <Group>
            <Text size="sm">Welcome, {admin.name}</Text>
            <Button onClick={logout} variant="light" color="red" size="xs" leftSection={<IconLogout size={14}/>}>
              Logout
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <NavLink 
          component={RouterNavLink} to="/" end label="Dashboard"
          leftSection={<IconGauge size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />
        <NavLink 
          component={RouterNavLink} to="/customers" label="Customers"
          leftSection={<IconUsers size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />
        <NavLink 
          component={RouterNavLink} to="/quotations" label="Permintaan Penawaran"
          leftSection={<IconClipboardList size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />
        <NavLink 
          label="Catalog"
          leftSection={<IconPackage size="1rem" stroke={1.5} />}
          childrenOffset={28}
          defaultOpened
        >
          <NavLink 
            component={RouterNavLink} to="/products" label="Products"
            onClick={opened ? toggle : undefined}
          />
          <NavLink 
            component={RouterNavLink} to="/categories" label="Categories"
            onClick={opened ? toggle : undefined}
          />
        </NavLink>
        
        <NavLink 
          label="Blog"
          leftSection={<IconArticle size="1rem" stroke={1.5} />}
          childrenOffset={28}
          defaultOpened
        >
          <NavLink 
            component={RouterNavLink} to="/blogs" label="Daftar Artikel"
            onClick={opened ? toggle : undefined}
          />
          <NavLink 
            component={RouterNavLink} to="/blog-categories" label="Kategori Blog"
            onClick={opened ? toggle : undefined}
          />
        </NavLink>

        <NavLink 
          component={RouterNavLink} to="/faqs" label="Manajemen FAQ"
          leftSection={<IconMessageQuestion size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />

        <NavLink 
          component={RouterNavLink} to="/partners" label="Manajemen Partner"
          leftSection={<IconAffiliate size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />

        {/* --- NEW: Social Link Navigation --- */}
        {/* 2. Add this NavLink for the Social Link Management page */}
        <NavLink 
          component={RouterNavLink} to="/socials" label="Link Sosial"
          leftSection={<IconShare size="1rem" stroke={1.5} />}
          onClick={opened ? toggle : undefined}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <Toaster position="top-right" />
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}