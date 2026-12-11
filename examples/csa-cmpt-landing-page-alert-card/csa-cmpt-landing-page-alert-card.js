/**
 * Vanilla JS conversion of rule!CSA_CMPT_LandingPageAlertCard.
 * Depends on: AppianCardLayout, AppianRichTextDisplayField, AppianIcons (window globals).
 */
(function () {
  'use strict';

  const DEMO_ALERTS = [
    {
      userFullName: 'John Doe',
      label: 'New Lead Assignment',
      message: 'You have been assigned a new lead from Tech Solutions Inc.',
      timestamp: '09/27/2026 01:32:10 AM EST',
    },
    {
      userFullName: 'Jane Smith',
      label: 'Follow-up Required',
      message: 'Lead ABC Corp requires immediate follow-up',
      timestamp: '09/16/2026 09:06:55 PM EST',
    },
    {
      userFullName: 'Amanda Brown',
      label: 'New Lead Assignment',
      message: 'You have been assigned a new lead from Tech Solutions Inc.',
      timestamp: '09/29/2026 01:32:10 AM EST',
    },
    {
      userFullName: 'Adam Solomon',
      label: 'Follow-up Required',
      message: 'Lead MM Corp requires immediate follow-up',
      timestamp: '10/15/2026 09:06:55 PM EST',
    },
  ];

  /**
   * Creates one alert card DOM element.
   * @param {{ userFullName: string, label: string, message: string, timestamp: string }} alert
   */
  function createAlertCard(alert) {
    const isFollowUp = String(alert.label) === 'Follow-up Required';
    const icon  = isFollowUp ? 'CLOCK-O' : 'BELL';
    const color = isFollowUp ? '#C45C26' : '#1F6F8B';

    const richText = AppianRichTextDisplayField.createRichTextDisplayField({
      labelPosition: 'COLLAPSED',
      value: [
        { type: 'richTextIcon', icon, color, size: 'MEDIUM' },
        { type: 'richTextItem', text: `  ${alert.label}`, style: 'STRONG', size: 'MEDIUM' },
        '\n',
        { type: 'richTextItem', text: alert.userFullName, style: 'STRONG', color: 'SECONDARY', size: 'SMALL' },
        { type: 'richTextItem', text: ` · ${alert.message}`, size: 'SMALL' },
        '\n',
        {
          type: 'richTextItem',
          text: [
            { type: 'richTextIcon', icon: 'calendar', color: 'SECONDARY', size: 'SMALL' },
            ` ${alert.timestamp}`,
          ],
          color: 'SECONDARY',
          size: 'SMALL',
        },
      ],
    });

    return AppianCardLayout.createCardLayout({
      shape: 'SEMI_ROUNDED',
      padding: 'STANDARD',
      marginBelow: 'LESS',
      showBorder: true,
      style: '#FFFFFF',
      contents: [richText.element],
    });
  }

  function mount() {
    const root = document.getElementById('app');
    if (!root) return;

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'max-width: 400px; margin: 24px auto; padding: 0 16px;';

    for (const alert of DEMO_ALERTS) {
      const card = createAlertCard(alert);
      wrapper.appendChild(card.element);
    }

    root.appendChild(wrapper);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
