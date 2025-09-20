import { type NavItem } from '@/types';
import { LayoutGrid, Users, Image, Settings, Shield } from 'lucide-react';
import { hasPermission } from '@/utils/authorization';

declare global {
    interface Window {
        enabledAddons?: any[];
    }
}

export const getCompanyMenuItems = (t: any, permissions: any[], auth: any,referralSettings: any): NavItem[] => {
    const items: NavItem[] = [];

    // Dashboard
    if (hasPermission(permissions, 'manage-dashboard')) {
        items.push({
            title: t('Dashboard'),
            href: route('dashboard'),
            icon: LayoutGrid,
            order: 10,
        });
    }

    // Staff section
    const staffChildren = [];
    if (hasPermission(permissions, 'manage-users')) {
        staffChildren.push({
            title: t('Users'),
            href: route('users.index')
        });
    }
    if (hasPermission(permissions, 'manage-roles')) {
        staffChildren.push({
            title: t('Roles'),
            href: route('roles.index')
        });
    }
    if (staffChildren.length > 0) {
        items.push({
            title: t('Staff'),
            icon: Users,
            children: staffChildren,
            order: 20,
        });
    }

    // Media Library
    if (hasPermission(permissions, 'manage-media')) {
        items.push({
            title: t('Media Library'),
            href: route('media-library'),
            icon: Image,
            order: 30,
        });
    }

    // Settings
    if (hasPermission(permissions, 'manage-settings')) {
        items.push({
            title: t('Settings'),
            href: route('settings'),
            icon: Settings,
            order: 40,
        });
    }

    // Sort items by order
    return items.sort((a, b) => (a.order || 999) - (b.order || 999));
};
