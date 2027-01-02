'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

function closeHeaderMenus(dismissHovered = false) {
  document.querySelectorAll('.elementor-61 .sub-menu').forEach((menu) => {
    const el = menu as HTMLElement;
    el.classList.remove('elementor-active');
    el.style.removeProperty('display');
    el.style.removeProperty('opacity');
    el.style.removeProperty('visibility');
    if (dismissHovered) {
      const parentLi = el.closest('.menu-item-has-children');
      if (parentLi) parentLi.classList.add('am-submenu-dismissed');
    }
  });

  document.querySelectorAll('.elementor-61 .elementor-menu-toggle.elementor-active').forEach((btn) => {
    btn.classList.remove('elementor-active');
    btn.setAttribute('aria-expanded', 'false');
  });

  document
    .querySelectorAll('.elementor-61 .elementor-nav-menu--dropdown.elementor-nav-menu__container')
    .forEach((nav) => {
      nav.classList.remove('elementor-active');
      nav.setAttribute('aria-hidden', 'true');
      (nav as HTMLElement).style.display = 'none';
    });

  const activeEl = document.activeElement as HTMLElement | null;
  if (activeEl && activeEl.closest('.elementor-61')) {
    activeEl.blur();
  }
}

export default function HeaderClient() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const lastDismissedAt = useRef(0);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      closeHeaderMenus(false);
      return;
    }
    // Close any open menu on route change without blocking the next hover
    closeHeaderMenus(false);
  }, [pathname]);

  useEffect(() => {
    const handleMenuToggleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const button = target.closest('.elementor-menu-toggle');
      if (!button) return;

      e.preventDefault();
      const isActive = button.classList.contains('elementor-active');
      button.classList.toggle('elementor-active', !isActive);
      button.setAttribute('aria-expanded', isActive ? 'false' : 'true');

      const parent = button.closest('.elementor-widget-nav-menu');
      if (parent) {
        const nav = parent.querySelector('.elementor-nav-menu--dropdown.elementor-nav-menu__container');
        if (nav) {
          nav.classList.toggle('elementor-active', !isActive);
          nav.setAttribute('aria-hidden', isActive ? 'true' : 'false');
          (nav as HTMLElement).style.display = isActive ? 'none' : 'block';
        }
      }
    };

    const handleNavLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('.elementor-61 a') as HTMLAnchorElement | null;
      if (!link) return;

      const isInsideSubMenu = Boolean(link.closest('.sub-menu'));
      const parentLi = link.closest('.menu-item-has-children');

      // Mobile: toggle submenu ONLY when tapping the parent trigger link itself
      if (parentLi && !isInsideSubMenu && window.innerWidth < 768) {
        const subMenu = parentLi.querySelector('.sub-menu') as HTMLElement | null;
        if (subMenu) {
          e.preventDefault();
          parentLi.classList.remove('am-submenu-dismissed');
          const isOpen = subMenu.classList.contains('elementor-active');
          subMenu.classList.toggle('elementor-active', !isOpen);
          subMenu.style.display = isOpen ? 'none' : 'block';
          return;
        }
      }

      // Close dropdown and mobile drawer immediately once a country / nav link is clicked
      if (isInsideSubMenu || (link.closest('.elementor-nav-menu') && !parentLi)) {
        lastDismissedAt.current = Date.now();
        closeHeaderMenus(true);
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const target = e.target as HTMLElement;
      const li = target.closest('.menu-item-has-children');
      if (!li) return;

      // Re-enable dropdown as soon as the user hovers the top-level menu trigger again
      const isTriggerHover = Boolean(target.closest('.menu-item-has-children > a')) && !target.closest('.sub-menu');
      if (li.classList.contains('am-submenu-dismissed')) {
        if (isTriggerHover && Date.now() - lastDismissedAt.current > 150) {
          li.classList.remove('am-submenu-dismissed');
        } else {
          return;
        }
      }

      const subMenu = li.querySelector('.sub-menu') as HTMLElement | null;
      if (subMenu) {
        subMenu.style.setProperty('display', 'block', 'important');
        subMenu.style.setProperty('opacity', '1', 'important');
        subMenu.style.setProperty('visibility', 'visible', 'important');
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const target = e.target as HTMLElement;
      const relatedTarget = e.relatedTarget as Node | null;

      const li = target.closest('.menu-item-has-children');
      if (li && (!relatedTarget || !li.contains(relatedTarget))) {
        li.classList.remove('am-submenu-dismissed');
        const subMenu = li.querySelector('.sub-menu') as HTMLElement | null;
        if (subMenu) {
          subMenu.style.removeProperty('display');
          subMenu.style.removeProperty('opacity');
          subMenu.style.removeProperty('visibility');
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        lastDismissedAt.current = Date.now();
        closeHeaderMenus(true);
      }
    };

    document.addEventListener('click', handleMenuToggleClick);
    document.addEventListener('click', handleNavLinkClick);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleMenuToggleClick);
      document.removeEventListener('click', handleNavLinkClick);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
