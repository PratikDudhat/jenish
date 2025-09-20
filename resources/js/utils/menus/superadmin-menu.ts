import { type NavItem } from '@/types';
import { LayoutGrid, Image, Palette, Mail, Settings, Users, Shield } from 'lucide-react';
import { hasPermission } from '@/utils/authorization';

declare global {
    interface Window {
        enabledAddons?: any[];
    }
}

export const getSuperAdminMenuItems = (t: any, permissions: any[] = []): NavItem[] => {
    const items: NavItem[] = [
    {
        title: t('Dashboard'),
        href: route('dashboard'),
        icon: LayoutGrid,
        order: 10,
    },
    {
        title: t('Users'),
        href: route('users.index'),
        icon: Users,
        order: 20,
    },
    {
        title: t('Roles'),
        href: route('roles.index'),
        icon: Shield,
        order: 30,
    },
    {
        title: t('Media Library'),
        href: route('media-library'),
        icon: Image,
        order: 40,
    },
    {
        title: t('Landing Page'),
        icon: Palette,
        children: [
            {
                title: t('Landing Page'),
                href: route('landing-page')
            },
            {
                title: t('Custom Pages'),
                href: route('landing-page.custom-pages.index')
            }
        ],
        order: 50,
    },
    {
        title: t('Email Templates'),
        href: route('email-templates.index'),
        icon: Mail,
        order: 60,
    },
    {
        title: t('Settings'),
        href: route('settings'),
        icon: Settings,
        order: 70,
    }
];

    // Sort items by order
    return items.sort((a, b) => (a.order || 999) - (b.order || 999));
};
