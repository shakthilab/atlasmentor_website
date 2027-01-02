import fs from 'fs';
import path from 'path';
import HeaderClient from './HeaderClient';
import RichHtml from './RichHtml';

export default function Header() {
  const headerHtmlPath = path.join(process.cwd(), 'data/globals/header.html');
  const headerHtml = fs.readFileSync(headerHtmlPath, 'utf8');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        /* Enforce submenu dropdown visibility on hover for desktop/tablet screens */
        @media (min-width: 768px) {
          /* Prevent overflow clipping in the header and all its descendant containers */
          header.elementor-location-header,
          header.elementor-location-header *,
          .elementor-61,
          .elementor-61 * {
            overflow: visible !important;
          }

          /* Force display and prevent clipping of submenu dropdowns on hover */
          .elementor-nav-menu li.menu-item-has-children:not(.am-submenu-dismissed):hover > ul.sub-menu,
          .elementor-nav-menu li.menu-item-has-children:not(.am-submenu-dismissed):focus-within > ul.sub-menu {
            display: block !important;
            opacity: 1 !important;
            visibility: visible !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }

          /* Keep submenu hidden after choosing a link until the pointer leaves */
          .elementor-nav-menu li.menu-item-has-children.am-submenu-dismissed > ul.sub-menu {
            display: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }
        }

        /* Align Register Now and Login buttons horizontally */
        .elementor-element.elementor-element-fea93ae {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-end !important;
          gap: 12px !important;
          flex-wrap: nowrap !important;
        }

        /* Reset widget layout in this container */
        .elementor-element.elementor-element-fea93ae .elementor-widget-button {
          margin: 0 !important;
          width: auto !important;
        }

        /* Adjust widths on desktop to accommodate both buttons side-by-side */
        @media (min-width: 1025px) {
          .elementor-61 .elementor-element.elementor-element-fea93ae {
            --width: 25% !important;
            width: 25% !important;
          }
          .elementor-61 .elementor-element.elementor-element-764c114 {
            --width: 55% !important;
            width: 55% !important;
          }
        }

        @media (min-width: 768px) and (max-width: 1024px) {
          .elementor-61 .elementor-element.elementor-element-fea93ae {
            --width: 32% !important;
            width: 32% !important;
          }
          .elementor-61 .elementor-element.elementor-element-764c114 {
            --width: 48% !important;
            width: 48% !important;
          }
        }

        @media (max-width: 767px) {
          .elementor-61 .elementor-element.elementor-element-fea93ae {
            --width: 58% !important;
            width: 58% !important;
          }
          .elementor-61 .elementor-element.elementor-element-b5bc2e9 {
            --width: 30% !important;
            width: 30% !important;
          }
          .elementor-61 .elementor-element.elementor-element-764c114 {
            --width: 8% !important;
            width: 8% !important;
          }
        }

        /* Custom Styles for the Hollow/Ghost Login Button */
        .elementor-element-login-btn a.elementor-button {
          background-color: transparent !important;
          color: #de8017 !important;
          border: 2px solid #de8017 !important;
          padding: 10px 20px !important;
          border-radius: 5px !important;
          font-weight: 600 !important;
          transition: all 0.3s ease !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          height: auto !important;
          line-height: 1 !important;
          text-decoration: none !important;
        }

        .elementor-element-login-btn a.elementor-button:hover {
          background-color: #de8017 !important;
          color: #ffffff !important;
          text-decoration: none !important;
        }

        /* Match typography and alignment for the Register Now button */
        .elementor-element-bd72c9e a.elementor-button {
          padding: 10px 20px !important;
          border-radius: 5px !important;
          font-weight: 600 !important;
          border: 2px solid transparent !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          height: auto !important;
          line-height: 1 !important;
          text-decoration: none !important;
        }

        /* Keep contact numbers/email visible on left; uniform 16px social icons (Instagram, YouTube, Facebook) on right */
        .elementor-61 .elementor-element.elementor-element-e3a68eb {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          padding-left: 24px !important;
          padding-right: 24px !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6,
        .elementor-61 .elementor-element.elementor-element-289aefd,
        .elementor-61 .elementor-element.elementor-element-1fa4c3f {
          width: auto !important;
          max-width: none !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 {
          --e-icon-list-icon-size: 16px !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 .elementor-icon-list-items.elementor-inline-items,
        .elementor-61 .elementor-element.elementor-element-117711d .elementor-icon-list-items.elementor-inline-items {
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 12px 22px !important;
          margin: 0 !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item,
        .elementor-61 .elementor-element.elementor-element-117711d .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item {
          margin: 0 !important;
          padding: 0 !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 .elementor-icon-list-item > a,
        .elementor-61 .elementor-element.elementor-element-117711d .elementor-icon-list-item > a {
          display: inline-flex !important;
          align-items: center !important;
          gap: 6px !important;
          white-space: nowrap !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 .elementor-icon-list-icon,
        .elementor-61 .elementor-element.elementor-element-117711d .elementor-icon-list-icon {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 0 !important;
        }
        .elementor-61 .elementor-element.elementor-element-7ced0d6 .elementor-icon-list-icon i,
        .elementor-61 .elementor-element.elementor-element-117711d .elementor-icon-list-icon i {
          font-size: 16px !important;
          width: 16px !important;
          height: 16px !important;
          line-height: 16px !important;
          color: #ffffff !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e {
          --icon-size: 16px !important;
          --grid-column-gap: 10px !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e > .elementor-widget-container {
          padding: 0 !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e .elementor-social-icons-wrapper {
          display: flex !important;
          align-items: center !important;
          gap: 10px !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e .elementor-social-icon {
          width: 30px !important;
          height: 30px !important;
          padding: 0 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          background-color: transparent !important;
          border: none !important;
          border-radius: 4px !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e .elementor-social-icon svg {
          width: 16px !important;
          height: 16px !important;
          fill: #ffffff !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e .elementor-social-icon:hover {
          background-color: rgba(255, 255, 255, 0.16) !important;
        }
        .elementor-61 .elementor-element.elementor-element-f267e6e .elementor-social-icon:hover svg {
          fill: #ffffff !important;
        }
      `}} />
      <RichHtml html={headerHtml} />
      <HeaderClient />
    </>
  );
}
